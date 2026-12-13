package com.rescuelink.payment;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import tools.jackson.databind.JsonNode;

@Service
public class PaymentService {

    private final JdbcTemplate jdbc;
    private final RazorpayGateway gateway;
    private final TransactionTemplate transaction;

    public PaymentService(
            JdbcTemplate jdbc,
            RazorpayGateway gateway,
            TransactionTemplate transaction) {

        this.jdbc = jdbc;
        this.gateway = gateway;
        this.transaction = transaction;
    }

    private record Assignment(
        Long id,
        BigDecimal amount,
        String status
    ) {}

    private ResponseStatusException conflict(
            String message) {

        return new ResponseStatusException(
            HttpStatus.CONFLICT,
            message
        );
    }

    private Assignment authorize(
            long userId,
            long assignmentId,
            boolean mechanic,
            boolean lock) {

        String owner = mechanic
            ? "sp.user_id"
            : "r.customer_id";

        String sql = """
            SELECT a.id, a.final_cost, a.status
            FROM service_assignments a
            JOIN assistance_requests r
                ON r.id = a.request_id
            JOIN service_provider_profiles sp
                ON sp.id = a.mechanic_id
            WHERE a.id = ?
            AND
            """ + owner + " = ?"
            + (lock ? " FOR UPDATE" : "");

        List<Assignment> rows = jdbc.query(
            sql,
            (rs, row) -> new Assignment(
                rs.getLong("id"),
                rs.getBigDecimal("final_cost"),
                rs.getString("status")
            ),
            assignmentId,
            userId
        );

        if (rows.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Assignment not found"
            );
        }

        Assignment assignment = rows.getFirst();

        if (!"COMPLETED".equals(assignment.status())
                || assignment.amount() == null) {

            throw conflict(
                "Confirm service completion before payment"
            );
        }

        return assignment;
    }

    private PaymentResponse mapPayment(
            ResultSet rs,
            int row) throws SQLException {

        var paid = rs.getTimestamp("paid_at");

        return new PaymentResponse(
            rs.getLong("assignment_id"),
            rs.getBigDecimal("amount"),
            rs.getString("currency"),
            rs.getString("gateway_order_id"),
            rs.getString("gateway_payment_id"),
            rs.getString("payment_status"),
            rs.getString("payment_method"),
            gateway.keyId(),
            paid == null ? null : paid.toLocalDateTime()
        );
    }

    private PaymentResponse find(long assignmentId) {

        List<PaymentResponse> rows = jdbc.query(
            "SELECT * FROM payments WHERE assignment_id = ?",
            this::mapPayment,
            assignmentId
        );

        return rows.isEmpty()
            ? null
            : rows.getFirst();
    }

    public PaymentResponse status(
            long userId,
            long assignmentId,
            boolean mechanic) {

        Assignment assignment = authorize(
            userId, assignmentId, mechanic, false
        );

        PaymentResponse existing = find(assignmentId);

        if (existing != null) {
            return existing;
        }

        return new PaymentResponse(
            assignmentId,
            assignment.amount(),
            "INR",
            null,
            null,
            assignment.amount().signum() == 0
                ? "NOT_REQUIRED"
                : "UNPAID",
            null,
            gateway.keyId(),
            null
        );
    }

    public PaymentResponse createOrder(
            long userId,
            long assignmentId) {

        Assignment assignment = authorize(
            userId, assignmentId, false, false
        );

        long paise = assignment.amount()
            .movePointRight(2)
            .longValueExact();

        if (paise > 0 && paise < 100) {
            throw conflict(
                "Minimum supported test payment is INR 1"
            );
        }

        if (paise > 0) {
            gateway.checkConfiguration();
        }

        // Reserve exactly one payment record before
        // calling the external gateway.

        boolean created = Boolean.TRUE.equals(
            transaction.execute(tx -> {

                authorize(
                    userId,
                    assignmentId,
                    false,
                    true
                );

                if (find(assignmentId) != null) {
                    return false;
                }

                jdbc.update("""
                    INSERT INTO payments (
                        assignment_id,
                        amount,
                        currency,
                        payment_status
                    )
                    VALUES (?, ?, 'INR', ?)
                    """,
                    assignmentId,
                    assignment.amount(),
                    paise == 0
                        ? "NOT_REQUIRED"
                        : "CREATING"
                );

                return true;
            })
        );

        PaymentResponse existing = find(assignmentId);

        if (!created || paise == 0) {
            return existing;
        }

        // Do not automatically create a second order
        // after an uncertain gateway failure.

        JsonNode order = gateway.createOrder(
            paise,
            "RL-" + assignmentId
        );

        String orderId = order.path("id").asText();

        if (!orderId.matches("order_[A-Za-z0-9]+")
                || order.path("amount").asLong() != paise
                || !"INR".equals(
                    order.path("currency").asText()
                )) {

            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Unexpected payment order response"
            );
        }

        jdbc.update("""
            UPDATE payments
            SET gateway_order_id = ?,
                payment_status = 'CREATED'
            WHERE assignment_id = ?
            AND payment_status = 'CREATING'
            """,
            orderId,
            assignmentId
        );

        return find(assignmentId);
    }

    public PaymentResponse verify(
            long userId,
            long assignmentId,
            PaymentVerificationRequest request) {

        authorize(
            userId, assignmentId, false, false
        );

        gateway.checkConfiguration();

        PaymentResponse payment = find(assignmentId);

        if (payment == null || payment.orderId() == null) {
            throw conflict("Payment order not found");
        }

        if (!payment.orderId().equals(
                request.razorpay_order_id())) {

            throw conflict("Payment order mismatch");
        }

        boolean valid = PaymentSignature.verify(
            payment.orderId() + "|"
                + request.razorpay_payment_id(),

            request.razorpay_signature(),

            gateway.secret()
        );

        if (!valid) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid payment signature"
            );
        }

        JsonNode captured = gateway.fetchPayment(
            request.razorpay_payment_id()
        );

        return recordCaptured(payment, captured);
    }

    public PaymentResponse reconcile(
            long userId,
            long assignmentId) {

        authorize(
            userId, assignmentId, false, false
        );

        PaymentResponse payment = find(assignmentId);

        if (payment == null) {
            return status(userId, assignmentId, false);
        }

        if ("PAID".equals(payment.status())
                || payment.orderId() == null) {
            return payment;
        }

        JsonNode result = gateway.fetchOrderPayments(
            payment.orderId()
        );

        for (JsonNode item : result.path("items")) {

            if ("captured".equals(
                    item.path("status").asText())) {

                return recordCaptured(payment, item);
            }
        }

        return payment;
    }

    private PaymentResponse recordCaptured(
            PaymentResponse payment,
            JsonNode captured) {

        long expectedAmount = payment.amount()
            .movePointRight(2)
            .longValueExact();

        if (!payment.orderId().equals(
                    captured.path("order_id").asText()
                )
                || expectedAmount !=
                    captured.path("amount").asLong()
                || !"INR".equals(
                    captured.path("currency").asText()
                )
                || !"captured".equals(
                    captured.path("status").asText()
                )) {

            throw conflict(
                "Payment has not been captured "
                + "for the expected order and amount"
            );
        }

        String paymentId = captured.path("id").asText();

        if (!paymentId.matches("pay_[A-Za-z0-9]+")) {
            throw conflict("Invalid gateway payment ID");
        }

        return transaction.execute(tx -> {

            jdbc.update("""
                UPDATE payments
                SET gateway_payment_id = ?,
                    payment_status = 'PAID',
                    payment_method = ?,
                    paid_at = CURRENT_TIMESTAMP
                WHERE assignment_id = ?
                AND gateway_order_id = ?
                AND payment_status = 'CREATED'
                """,
                paymentId,
                captured.path("method").asText("unknown"),
                payment.assignmentId(),
                payment.orderId()
            );

            PaymentResponse result =
                find(payment.assignmentId());

            if (result == null
                    || !"PAID".equals(result.status())
                    || !paymentId.equals(result.paymentId())) {

                throw conflict(
                    "Payment reconciliation conflict"
                );
            }

            return result;
        });
    }

    public List<Map<String, Object>> adminHistory(
            int page) {

        int offset = Math.max(0, Math.min(page, 10000))
            * 20;

        return jdbc.queryForList("""
            SELECT
                p.assignment_id,
                p.amount,
                p.currency,
                p.payment_status,
                p.payment_method,
                p.gateway_payment_id,
                p.created_at,
                p.paid_at,
                r.request_reference,
                u.full_name AS customer_name
            FROM payments p
            JOIN service_assignments a
                ON a.id = p.assignment_id
            JOIN assistance_requests r
                ON r.id = a.request_id
            JOIN users u
                ON u.id = r.customer_id
            ORDER BY p.id DESC
            LIMIT 20 OFFSET ?
            """, offset);
    }

    public Map<String, Object> adminSummary() {

        return jdbc.queryForMap("""
            SELECT
                COUNT(*) AS total_records,
                COALESCE(SUM(
                    CASE WHEN payment_status = 'PAID'
                    THEN 1 ELSE 0 END
                ), 0) AS paid_count,
                COALESCE(SUM(
                    CASE WHEN payment_status = 'PAID'
                    THEN amount ELSE 0 END
                ), 0) AS collected_amount
            FROM payments
            """);
    }

    public Map<String, Object> mechanicSummary(
            long userId) {

        return jdbc.queryForMap("""
            SELECT
                COUNT(*) AS paid_services,
                COALESCE(SUM(p.amount), 0)
                    AS recorded_earnings
            FROM payments p
            JOIN service_assignments a
                ON a.id = p.assignment_id
            JOIN service_provider_profiles sp
                ON sp.id = a.mechanic_id
            WHERE sp.user_id = ?
            AND p.payment_status = 'PAID'
            """, userId);
    }
}
