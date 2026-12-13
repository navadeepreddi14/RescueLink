package com.rescuelink.payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
    Long assignmentId,
    BigDecimal amount,
    String currency,
    String orderId,
    String paymentId,
    String status,
    String method,
    String keyId,
    LocalDateTime paidAt
) {}
