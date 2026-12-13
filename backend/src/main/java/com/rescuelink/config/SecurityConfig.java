package com.rescuelink.config;

import jakarta.servlet.DispatcherType;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.oauth2.jwt.JwtDecoder;

import org.springframework.security.web.SecurityFilterChain;

import com.rescuelink.security.CustomUserDetailsService;
import com.rescuelink.security.jwt.JwtUserAuthenticationConverter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {


    // PASSWORD ENCODER

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder(12);
    }


    // AUTHENTICATION PROVIDER

    @Bean
    public DaoAuthenticationProvider authenticationProvider(

            CustomUserDetailsService userDetailsService,

            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =

                new DaoAuthenticationProvider(
                        userDetailsService
                );

        provider.setPasswordEncoder(
                passwordEncoder
        );

        return provider;
    }


    // AUTHENTICATION MANAGER

    @Bean
    public AuthenticationManager authenticationManager(

            DaoAuthenticationProvider provider) {

        return new ProviderManager(provider);
    }


    // SECURITY FILTER CHAIN

    @Bean
    public SecurityFilterChain securityFilterChain(

            HttpSecurity http,

            JwtDecoder jwtDecoder,

            JwtUserAuthenticationConverter jwtConverter)

            throws Exception {

        http

            // DISABLE CSRF FOR STATELESS JWT APIs

            .csrf(csrf -> csrf.disable())


            // ENABLE CORS

            .cors(Customizer.withDefaults())


            // STATELESS SESSION MANAGEMENT

            .sessionManagement(session ->

                    session.sessionCreationPolicy(

                            SessionCreationPolicy.STATELESS
                    )
            )


            // DISABLE DEFAULT LOGIN FORM

            .formLogin(form -> form.disable())


            // DISABLE HTTP BASIC AUTHENTICATION

            .httpBasic(basic -> basic.disable())


            // ENDPOINT AUTHORIZATION

            .authorizeHttpRequests(auth -> auth

                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()


                // =========================================
                // PUBLIC WEBSOCKET HANDSHAKE
                // STOMP AUTHENTICATION IS HANDLED SEPARATELY
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/ws"

                ).permitAll()


                // =========================================
                // PUBLIC HEALTH ENDPOINTS
                // =========================================

                .requestMatchers(

                        "/api/v1/health",

                        "/actuator/health",

                        "/actuator/health/**"

                ).permitAll()


                // =========================================
                // PUBLIC AUTHENTICATION ENDPOINTS
                // =========================================

                .requestMatchers(

                        HttpMethod.POST,

                        "/api/v1/auth/register",

                        "/api/v1/auth/login"

                ).permitAll()


                // =========================================
                // CURRENT AUTHENTICATED USER
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/api/v1/auth/me"

                ).authenticated()


                // =========================================
                // ADMIN ENDPOINTS
                // =========================================

                .requestMatchers(

                        "/api/v1/admin/**"

                ).hasRole("ADMIN")


                // =========================================
                // MECHANIC PROFILE MANAGEMENT
                // =========================================

                .requestMatchers(

                        "/api/v1/mechanics/profile",

                        "/api/v1/mechanics/availability",

                        "/api/v1/mechanics/location"

                ).hasRole("MECHANIC")


                // =========================================
                // CUSTOMER - NEARBY MECHANICS
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/api/v1/mechanics/nearby"

                ).hasRole("CUSTOMER")


                // =========================================
                // CUSTOMER - PRICE ESTIMATION
                // =========================================

                .requestMatchers(

                        HttpMethod.POST,

                        "/api/v1/assistance/estimate"

                ).hasRole("CUSTOMER")


                // =========================================
                // MECHANIC - AVAILABLE REQUESTS
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/api/v1/mechanics/requests"

                ).hasRole("MECHANIC")


                // =========================================
                // MECHANIC - ACCEPT ASSISTANCE REQUEST
                // MUST BE BEFORE GENERAL CUSTOMER RULE
                // =========================================

                .requestMatchers(

                        HttpMethod.POST,

                        "/api/v1/assistance/requests/*/accept"

                ).hasRole("MECHANIC")


                // =========================================
                // CUSTOMER - ASSISTANCE REQUEST MANAGEMENT
                // =========================================

                .requestMatchers(

                        "/api/v1/assistance/requests",

                        "/api/v1/assistance/requests/**"

                ).hasRole("CUSTOMER")


                // =========================================
                // PHASE 9 - CHAT READ STATUS
                // =========================================

                .requestMatchers(

                        HttpMethod.PATCH,

                        "/api/v1/messages/*/read"

                ).hasAnyRole(

                        "CUSTOMER",

                        "MECHANIC"
                )


                // =========================================
                // PHASE 9 - MECHANIC LOCATION UPDATE
                // =========================================

                .requestMatchers(

                        HttpMethod.POST,

                        "/api/v1/assignments/*/locations"

                ).hasRole("MECHANIC")


                // =========================================
                // PHASE 9 - CUSTOMER LIVE TRACKING
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/api/v1/assignments/*/locations/latest",

                        "/api/v1/assignments/*/locations/history"

                ).hasRole("CUSTOMER")


                // =========================================
                // PHASE 10 - MECHANIC SERVICE PROGRESS
                // =========================================

                .requestMatchers(

                        HttpMethod.PATCH,

                        "/api/v1/assignments/*/start-travel",

                        "/api/v1/assignments/*/arrive",

                        "/api/v1/assignments/*/start-service",

                        "/api/v1/assignments/*/complete-work"

                ).hasRole("MECHANIC")


                // =========================================
                // PHASE 10 - CUSTOMER CONFIRMATION
                // =========================================

                .requestMatchers(

                        HttpMethod.PATCH,

                        "/api/v1/assignments/*/confirm-completion"

                ).hasRole("CUSTOMER")


                // =========================================
                // PHASE 10 - CREATE REVIEW
                // =========================================

                .requestMatchers(

                        HttpMethod.POST,

                        "/api/v1/assignments/*/reviews"

                ).hasRole("CUSTOMER")


                // =========================================
                // PHASE 10 - MECHANIC REVIEWS
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/api/v1/mechanics/*/reviews"

                ).authenticated()


                // =========================================
                // ASSIGNMENT DETAILS, HISTORY, CHAT HISTORY
                // AND ASSIGNMENT REVIEWS
                // =========================================

                .requestMatchers(

                        HttpMethod.GET,

                        "/api/v1/assignments/**"

                ).hasAnyRole(

                        "CUSTOMER",

                        "MECHANIC"
                )


                // =========================================
                // CUSTOMER ROLE ENDPOINTS
                // =========================================

                .requestMatchers(

                        "/api/v1/customer/**"

                ).hasRole("CUSTOMER")


                // =========================================
                // MECHANIC ROLE ENDPOINTS
                // =========================================

                .requestMatchers(

                        "/api/v1/mechanic/**"

                ).hasRole("MECHANIC")


                // =========================================
                // DENY UNCONFIGURED ENDPOINTS
                // =========================================

                .anyRequest().denyAll()
            )


            // =============================================
            // JWT RESOURCE SERVER CONFIGURATION
            // =============================================

            .oauth2ResourceServer(oauth2 ->

                    oauth2.jwt(jwt -> jwt

                            .decoder(jwtDecoder)

                            .jwtAuthenticationConverter(
                                    jwtConverter
                            )
                    )
            );

        return http.build();
    }
}