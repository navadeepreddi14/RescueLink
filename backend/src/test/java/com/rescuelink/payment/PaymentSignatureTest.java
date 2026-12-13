package com.rescuelink.payment;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PaymentSignatureTest {

    @Test
    void acceptsKnownHmacVector() {

        assertTrue(PaymentSignature.verify(
            "The quick brown fox jumps over the lazy dog",
            "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8",
            "key"
        ));
    }

    @Test
    void rejectsIncorrectSignature() {

        assertFalse(PaymentSignature.verify(
            "order_123|pay_123",
            "0000000000000000000000000000000000000000000000000000000000000000",
            "test-secret"
        ));
    }

    @Test
    void rejectsMalformedSignature() {

        assertFalse(PaymentSignature.verify(
            "order_123|pay_123",
            "invalid",
            "test-secret"
        ));
    }

    @Test
    void rejectsMissingSecret() {

        assertFalse(PaymentSignature.verify(
            "order_123|pay_123",
            "abcd",
            ""
        ));
    }
}
