package com.rescuelink;

import java.time.Instant;
import java.util.Base64;
import java.util.Arrays;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.test.util.ReflectionTestUtils;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import com.rescuelink.config.JwtConfig;
import com.rescuelink.security.jwt.JwtService;
import com.rescuelink.user.entity.User;
import com.rescuelink.common.enums.Role;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private JwtEncoder jwtEncoder;
    private JwtDecoder jwtDecoder;
    private User user;

    @BeforeEach
    void setUp() {

        byte[] keyBytes = new byte[32];

        Arrays.fill(keyBytes, (byte) 42);

        String secret =
                Base64.getEncoder()
                      .encodeToString(keyBytes);

        JwtConfig config = new JwtConfig();

        SecretKey key = config.jwtSecretKey(secret);

        jwtEncoder = config.jwtEncoder(key);

        jwtDecoder = config.jwtDecoder(
                key,
                "rescuelink"
        );

        jwtService = new JwtService(
                jwtEncoder,
                30,
                "rescuelink"
        );

        user = new User();

        ReflectionTestUtils.setField(
                user,
                "id",
                101L
        );

        user.setFullName("Test Customer");
        user.setEmail("customer@example.com");
        user.setRole(Role.CUSTOMER);
    }

    @Test
    void shouldGenerateValidToken() {

        String token = jwtService.generateToken(user);

        assertNotNull(token);
        assertEquals(3, token.split("\\.").length);

        Jwt decoded = jwtDecoder.decode(token);

        assertEquals("101", decoded.getSubject());

        System.out.println("PASS: JWT generation");
    }

    @Test
    void shouldContainCorrectClaims() {

        Jwt decoded = jwtDecoder.decode(
                jwtService.generateToken(user)
        );

        assertEquals(
                "CUSTOMER",
                decoded.getClaimAsString("role")
        );

        assertEquals(
                "rescuelink",
                decoded.getClaimAsString("iss")
        );

        assertNotNull(decoded.getIssuedAt());
        assertNotNull(decoded.getExpiresAt());

        assertFalse(
                decoded.getClaims().containsKey("password")
        );

        assertFalse(
                decoded.getClaims().containsKey("passwordHash")
        );

        System.out.println("PASS: JWT claims");
    }

    @Test
    void shouldHaveCorrectExpiration() {

        Jwt decoded = jwtDecoder.decode(
                jwtService.generateToken(user)
        );

        long validity =
                decoded.getExpiresAt().getEpochSecond()
                - decoded.getIssuedAt().getEpochSecond();

        assertEquals(1800L, validity);
        assertEquals(1800L, jwtService.getExpirationSeconds());

        System.out.println("PASS: JWT expiration");
    }

    @Test
    void shouldRejectInvalidSignature() {

        byte[] wrongKeyBytes = new byte[32];

        Arrays.fill(wrongKeyBytes, (byte) 99);

        SecretKey wrongKey = new SecretKeySpec(
                wrongKeyBytes,
                "HmacSHA256"
        );

        JwtDecoder wrongDecoder =
                new JwtConfig().jwtDecoder(
                        wrongKey,
                        "rescuelink"
                );

        String token = jwtService.generateToken(user);

        assertThrows(
                JwtException.class,
                () -> wrongDecoder.decode(token)
        );

        System.out.println("PASS: Invalid signature rejected");
    }

    @Test
    void shouldRejectExpiredToken() {

        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("rescuelink")
                .subject("101")
                .issuedAt(now.minusSeconds(3600))
                .expiresAt(now.minusSeconds(120))
                .claim("role", "CUSTOMER")
                .build();

        JwsHeader header = JwsHeader
                .with(MacAlgorithm.HS256)
                .build();

        String token = jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();

        assertThrows(
                JwtException.class,
                () -> jwtDecoder.decode(token)
        );

        System.out.println("PASS: Expired token rejected");
    }

    @Test
    void shouldRejectWrongIssuer() {

        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("another-application")
                .subject("101")
                .issuedAt(now)
                .expiresAt(now.plusSeconds(1800))
                .claim("role", "CUSTOMER")
                .build();

        JwsHeader header = JwsHeader
                .with(MacAlgorithm.HS256)
                .build();

        String token = jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();

        assertThrows(
                JwtException.class,
                () -> jwtDecoder.decode(token)
        );

        System.out.println("PASS: Invalid issuer rejected");
    }
}