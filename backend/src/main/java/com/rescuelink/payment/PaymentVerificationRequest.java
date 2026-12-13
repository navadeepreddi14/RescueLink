package com.rescuelink.payment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PaymentVerificationRequest(

    @NotBlank
    @Size(max = 100)
    String razorpay_order_id,

    @NotBlank
    @Pattern(regexp = "pay_[A-Za-z0-9]+")
    @Size(max = 100)
    String razorpay_payment_id,

    @NotBlank
    @Pattern(regexp = "[a-fA-F0-9]{64}")
    String razorpay_signature

) {}
