package com.rescuelink.security.jwt;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import com.rescuelink.user.entity.User;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;

    private final long expirationMinutes;

    private final String issuer;

    public JwtService(
            JwtEncoder jwtEncoder,

            @Value("${rescuelink.jwt.expiration-minutes}")
            long expirationMinutes,

            @Value("${rescuelink.jwt.issuer}")
            String issuer) {

        this.jwtEncoder = jwtEncoder;
        this.expirationMinutes = expirationMinutes;
        this.issuer = issuer;
    }

    public String generateToken(User user) {

        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .subject(user.getId().toString())
                .issuedAt(now)
                .expiresAt(
                    now.plus(
                        expirationMinutes,
                        ChronoUnit.MINUTES
                    )
                )
                .claim("role", user.getRole().name())
                .build();

        JwsHeader header = JwsHeader
                .with(MacAlgorithm.HS256)
                .build();

        return jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }

    public long getExpirationSeconds() {

        return expirationMinutes * 60;
    }
}