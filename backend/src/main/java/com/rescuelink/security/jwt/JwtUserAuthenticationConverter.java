package com.rescuelink.security.jwt;

import java.util.List;

import org.springframework.stereotype.Component;

import org.springframework.core.convert.converter.Converter;

import org.springframework.security.authentication.AbstractAuthenticationToken;

import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;
import com.rescuelink.common.enums.AccountStatus;

@Component
public class JwtUserAuthenticationConverter
        implements Converter<Jwt, AbstractAuthenticationToken> {

    private final UserRepository userRepository;

    public JwtUserAuthenticationConverter(
            UserRepository userRepository) {

        this.userRepository = userRepository;
    }

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {

        Long userId;

        try {

            userId = Long.valueOf(jwt.getSubject());

        } catch (NumberFormatException exception) {

            throw new InvalidBearerTokenException(
                    "Invalid token subject"
            );
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                    new InvalidBearerTokenException(
                            "User account does not exist"
                    )
                );

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new InvalidBearerTokenException(
                    "User account is inactive"
            );
        }

        String tokenRole = jwt.getClaimAsString("role");

        if (!user.getRole().name().equals(tokenRole)) {

            throw new InvalidBearerTokenException(
                    "User role has changed"
            );
        }

        List<SimpleGrantedAuthority> authorities =
                List.of(
                    new SimpleGrantedAuthority(
                            "ROLE_" + user.getRole().name()
                    )
                );

        return new JwtAuthenticationToken(
                jwt,
                authorities,
                user.getId().toString()
        );
    }
}