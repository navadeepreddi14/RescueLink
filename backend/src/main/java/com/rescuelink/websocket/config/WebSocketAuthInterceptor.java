
package com.rescuelink.websocket.config;

import java.time.Instant;
import java.util.Set;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;

import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;

import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.jwt.JwtDecoder;

import org.springframework.stereotype.Component;

import com.rescuelink.security.jwt.JwtUserAuthenticationConverter;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private static final Set<String> ALLOWED_SUBSCRIPTIONS =
            Set.of(
                    "/user/queue/assistance-requests",
                    "/user/queue/assignment-updates",
                    "/user/queue/location-updates",
                    "/user/queue/messages",
                    "/user/queue/notifications",
                    "/user/queue/errors"
            );

    private final JwtDecoder jwtDecoder;

    private final JwtUserAuthenticationConverter converter;

    public WebSocketAuthInterceptor(
            JwtDecoder jwtDecoder,
            JwtUserAuthenticationConverter converter) {

        this.jwtDecoder = jwtDecoder;
        this.converter = converter;
    }

    @Override
    public Message<?> preSend(
            Message<?> message,
            MessageChannel channel) {

        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(
                        message,
                        StompHeaderAccessor.class
                );

        if (accessor == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();

        if (command == null
                || command == StompCommand.DISCONNECT) {

            return message;
        }

        // JWT AUTHENTICATION - CONNECT

        if (command == StompCommand.CONNECT
                || command == StompCommand.STOMP) {

            String authorization =
                    accessor.getFirstNativeHeader(
                            "Authorization"
                    );

            if (authorization == null
                    || !authorization.startsWith("Bearer ")) {

                throw new AccessDeniedException(
                        "Authentication required"
                );
            }

            String token = authorization.substring(7);

            var jwt = jwtDecoder.decode(token);

            if (jwt.getExpiresAt() == null
                    || !jwt.getExpiresAt().isAfter(Instant.now())) {

                throw new AccessDeniedException(
                        "Token expired"
                );
            }

            var authentication = converter.convert(jwt);

            if (authentication == null
                    || !authentication.isAuthenticated()) {

                throw new AccessDeniedException(
                        "Invalid authentication"
                );
            }

            accessor.setUser(authentication);

            return message;
        }

        // AUTHENTICATED PRINCIPAL VALIDATION

        if (!(accessor.getUser()
                instanceof JwtAuthenticationToken authentication)) {

            throw new AccessDeniedException(
                    "Authentication required"
            );
        }

        var jwt = authentication.getToken();

        if (jwt.getExpiresAt() == null
                || !jwt.getExpiresAt().isAfter(Instant.now())) {

            throw new AccessDeniedException(
                    "Token expired"
            );
        }

        // REVALIDATE CURRENT ACCOUNT STATUS AND ROLE

        var current = converter.convert(jwt);

        if (current == null
                || !current.isAuthenticated()) {

            throw new AccessDeniedException(
                    "Account is not authorized"
            );
        }

        String destination = accessor.getDestination();

        // SUBSCRIPTION AUTHORIZATION

        if (command == StompCommand.SUBSCRIBE) {

            if (destination == null
                    || !ALLOWED_SUBSCRIPTIONS.contains(destination)) {

                throw new AccessDeniedException(
                        "Subscription not permitted"
                );
            }

            if (destination.equals(
                    "/user/queue/assistance-requests")) {

                boolean mechanic =
                        current.getAuthorities()
                                .stream()
                                .anyMatch(authority ->
                                        authority.getAuthority()
                                                .equals("ROLE_MECHANIC")
                                );

                if (!mechanic) {

                    throw new AccessDeniedException(
                            "Mechanic role required"
                    );
                }
            }

            return message;
        }

        // UNSUBSCRIBE

        if (command == StompCommand.UNSUBSCRIBE) {
            return message;
        }

        // SEND AUTHORIZATION

        if (command == StompCommand.SEND) {

            boolean customer = current.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_CUSTOMER")
                    );

            boolean mechanic = current.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_MECHANIC")
                    );

            // CUSTOMER AND MECHANIC CHAT

            if ("/app/chat.send".equals(destination)
                    && (customer || mechanic)) {

                return message;
            }

            // MECHANIC LOCATION UPDATES

            if ("/app/location.update".equals(destination)
                    && mechanic) {

                return message;
            }

            // REJECT ALL OTHER DESTINATIONS

            throw new AccessDeniedException(
                    "Unauthorized message destination"
            );
        }

        // REJECT ALL OTHER STOMP COMMANDS

        throw new AccessDeniedException(
                "STOMP command not permitted"
        );
    }
}
