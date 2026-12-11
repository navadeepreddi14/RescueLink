package com.rescuelink;

import org.junit.jupiter.api.Test;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class PasswordEncoderTest {

    private final PasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder(12);

    @Test
    void shouldHashPassword() {

        String rawPassword = "RescueDemo@123";

        String hash = passwordEncoder.encode(rawPassword);

        assertNotNull(hash);
        assertNotEquals(rawPassword, hash);
        assertEquals(60, hash.length());

        System.out.println("PASS: Password hashing");
    }

    @Test
    void shouldMatchCorrectPassword() {

        String rawPassword = "RescueDemo@123";

        String hash = passwordEncoder.encode(rawPassword);

        assertTrue(
                passwordEncoder.matches(rawPassword, hash)
        );

        System.out.println("PASS: Correct password accepted");
    }

    @Test
    void shouldRejectIncorrectPassword() {

        String hash =
                passwordEncoder.encode("RescueDemo@123");

        assertFalse(
                passwordEncoder.matches("WrongPassword", hash)
        );

        System.out.println("PASS: Wrong password rejected");
    }

    @Test
    void shouldGenerateDifferentHashes() {

        String rawPassword = "RescueDemo@123";

        String hash1 = passwordEncoder.encode(rawPassword);
        String hash2 = passwordEncoder.encode(rawPassword);

        assertNotEquals(hash1, hash2);

        assertTrue(
                passwordEncoder.matches(rawPassword, hash1)
        );

        assertTrue(
                passwordEncoder.matches(rawPassword, hash2)
        );

        System.out.println("PASS: Random salt verified");
    }
}