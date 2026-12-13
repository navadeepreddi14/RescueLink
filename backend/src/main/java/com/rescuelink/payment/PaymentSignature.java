package com.rescuelink.payment;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public final class PaymentSignature {

    private PaymentSignature() {}

    public static boolean verify(
            String message,
            String signature,
            String secret) {

        if (signature == null || secret == null ||
                secret.isBlank()) {
            return false;
        }

        try {
            Mac mac = Mac.getInstance("HmacSHA256");

            mac.init(new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
            ));

            byte[] expected = mac.doFinal(
                message.getBytes(StandardCharsets.UTF_8)
            );

            byte[] received =
                HexFormat.of().parseHex(signature);

            return MessageDigest.isEqual(
                expected,
                received
            );

        } catch (Exception exception) {
            return false;
        }
    }
}
