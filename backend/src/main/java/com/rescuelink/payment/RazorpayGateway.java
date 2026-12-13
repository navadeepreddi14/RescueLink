package com.rescuelink.payment;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Component
public class RazorpayGateway {

    private final ObjectMapper mapper;
    private final String keyId;
    private final String secret;

    private final HttpClient client =
        HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public RazorpayGateway(
        ObjectMapper mapper,

        @Value("${rescuelink.payment.key-id:}")
        String keyId,

        @Value("${rescuelink.payment.key-secret:}")
        String secret
    ) {
        this.mapper = mapper;
        this.keyId = keyId;
        this.secret = secret;
    }

    public String keyId() {
        return keyId;
    }

    public String secret() {
        return secret;
    }

    public void checkConfiguration() {
        if (!keyId.startsWith("rzp_test_") ||
                secret.isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Razorpay Test Mode is not configured"
            );
        }
    }

    public JsonNode createOrder(
            long amount,
            String receipt) {

        return request(
            "POST",
            "/orders",
            Map.of(
                "amount", amount,
                "currency", "INR",
                "receipt", receipt,
                "partial_payment", false
            )
        );
    }

    public JsonNode fetchPayment(String id) {

        if (!id.matches("pay_[A-Za-z0-9]+")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid payment ID"
            );
        }

        return request(
            "GET",
            "/payments/" + id,
            null
        );
    }

    public JsonNode fetchOrderPayments(String orderId) {

        if (!orderId.matches("order_[A-Za-z0-9]+")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid order ID"
            );
        }

        return request(
            "GET",
            "/orders/" + orderId + "/payments",
            null
        );
    }

    private JsonNode request(
            String method,
            String endpoint,
            Object body) {

        checkConfiguration();

        try {
            String credentials =
                Base64.getEncoder().encodeToString(
                    (keyId + ":" + secret)
                    .getBytes(StandardCharsets.UTF_8)
                );

            HttpRequest.Builder builder =
                HttpRequest.newBuilder()
                    .uri(URI.create(
                        "https://api.razorpay.com/v1"
                        + endpoint
                    ))
                    .timeout(Duration.ofSeconds(20))
                    .header(
                        "Authorization",
                        "Basic " + credentials
                    )
                    .header(
                        "Content-Type",
                        "application/json"
                    );

            if ("POST".equals(method)) {

                builder.POST(
                    HttpRequest.BodyPublishers.ofString(
                        mapper.writeValueAsString(body)
                    )
                );

            } else {
                builder.GET();
            }

            HttpResponse<String> response =
                client.send(
                    builder.build(),
                    HttpResponse.BodyHandlers.ofString()
                );

            if (response.statusCode() < 200 ||
                    response.statusCode() >= 300) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Payment gateway request failed"
                );
            }

            return mapper.readTree(response.body());

        } catch (ResponseStatusException exception) {
            throw exception;

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Payment gateway request interrupted"
            );

        } catch (Exception exception) {

            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Payment gateway unavailable"
            );
        }
    }
}
