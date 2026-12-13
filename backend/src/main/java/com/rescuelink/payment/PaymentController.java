package com.rescuelink.payment;

import jakarta.validation.Valid;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@ConditionalOnProperty(name = "rescuelink.payment.enabled", havingValue = "true")
@RequestMapping("/api/v1")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    private long userId(Authentication auth) {
        return Long.parseLong(auth.getName());
    }

    @GetMapping("/customer/payments/{id}")
    public PaymentResponse customerStatus(
            Authentication auth,
            @PathVariable long id) {

        return service.status(
            userId(auth), id, false
        );
    }

    @PostMapping("/customer/payments/{id}/order")
    public PaymentResponse order(
            Authentication auth,
            @PathVariable long id) {

        return service.createOrder(
            userId(auth), id
        );
    }

    @PostMapping("/customer/payments/{id}/verify")
    public PaymentResponse verify(
            Authentication auth,
            @PathVariable long id,
            @Valid @RequestBody
            PaymentVerificationRequest request) {

        return service.verify(
            userId(auth), id, request
        );
    }

    @PostMapping("/customer/payments/{id}/reconcile")
    public PaymentResponse reconcile(
            Authentication auth,
            @PathVariable long id) {

        return service.reconcile(
            userId(auth), id
        );
    }

    @GetMapping("/mechanic/payments/{id}")
    public PaymentResponse mechanicStatus(
            Authentication auth,
            @PathVariable long id) {

        return service.status(
            userId(auth), id, true
        );
    }

    @GetMapping("/mechanic/payments/summary")
    public Map<String, Object> mechanicSummary(
            Authentication auth) {

        return service.mechanicSummary(
            userId(auth)
        );
    }

    @GetMapping("/admin/payments")
    public List<Map<String, Object>> adminHistory(
            @RequestParam(defaultValue = "0")
            int page) {

        return service.adminHistory(page);
    }

    @GetMapping("/admin/payments/summary")
    public Map<String, Object> adminSummary() {
        return service.adminSummary();
    }
}
