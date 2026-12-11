package com.rescuelink.auth.service;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.rescuelink.auth.dto.*;
import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;
import com.rescuelink.security.jwt.JwtService;
import com.rescuelink.common.enums.Role;
import com.rescuelink.common.enums.AccountStatus;

@Service
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationManager authenticationManager;

    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    // ========================================
    // USER REGISTRATION
    // ========================================

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        if (request.role() != Role.CUSTOMER
                && request.role() != Role.MECHANIC) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only CUSTOMER and MECHANIC registration is allowed"
            );
        }

        String email = normalizeEmail(request.email());

        String phone = request.phone().trim();

        validatePasswordLength(request.password());

        if (userRepository.existsByEmail(email)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        if (userRepository.existsByPhone(phone)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number is already registered"
            );
        }

        User user = new User();

        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(phone);

        user.setPasswordHash(
                passwordEncoder.encode(request.password())
        );

        user.setRole(request.role());

        user.setAccountStatus(AccountStatus.ACTIVE);

        User savedUser;

        try {

            savedUser = userRepository.saveAndFlush(user);

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Registration conflicts with existing data"
            );
        }

        return createAuthResponse(savedUser);
    }

    // ========================================
    // USER LOGIN
    // ========================================

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        String email = normalizeEmail(request.email());

        validatePasswordLength(request.password());

        try {

            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            email,
                            request.password()
                    )
            );

        } catch (LockedException | DisabledException exception) {

            User inactiveUser = userRepository.findByEmail(email)
                    .orElseThrow(this::invalidCredentials);

            // Verify password before revealing account status.
            if (!passwordEncoder.matches(
                    request.password(),
                    inactiveUser.getPasswordHash())) {

                throw invalidCredentials();
            }

            validateAccountStatus(inactiveUser);

            // Fail securely if authentication was rejected
            // for another account-related reason.
            throw invalidCredentials();

        } catch (BadCredentialsException
                | UsernameNotFoundException exception) {

            throw invalidCredentials();
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(this::invalidCredentials);

        validateAccountStatus(user);

        return createAuthResponse(user);
    }

    // ========================================
    // ACCOUNT STATUS VALIDATION
    // ========================================

    private void validateAccountStatus(User user) {

        if (user.getAccountStatus() == AccountStatus.SUSPENDED) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account has been suspended. "
                    + "Please contact the administrator."
            );
        }

        if (user.getAccountStatus() == AccountStatus.DISABLED) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account has been disabled. "
                    + "Please contact support."
            );
        }

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is inactive."
            );
        }
    }

    // ========================================
    // INVALID CREDENTIALS
    // ========================================

    private ResponseStatusException invalidCredentials() {

        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password. Please try again."
        );
    }

    // ========================================
    // CURRENT AUTHENTICATED USER
    // ========================================

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED,
                            "User not found"
                    )
                );

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Account is inactive"
            );
        }

        return UserResponse.from(user);
    }

    // ========================================
    // JWT RESPONSE GENERATION
    // ========================================

    private AuthResponse createAuthResponse(User user) {

        String accessToken = jwtService.generateToken(user);

        return new AuthResponse(
                accessToken,
                "Bearer",
                jwtService.getExpirationSeconds(),
                UserResponse.from(user)
        );
    }

    // ========================================
    // EMAIL NORMALIZATION
    // ========================================

    private String normalizeEmail(String email) {

        return email.trim()
                .toLowerCase(Locale.ROOT);
    }

    // ========================================
    // BCRYPT PASSWORD LENGTH VALIDATION
    // ========================================

    private void validatePasswordLength(String password) {

        int byteLength = password
                .getBytes(StandardCharsets.UTF_8)
                .length;

        if (byteLength > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must not exceed 72 UTF-8 bytes"
            );
        }
    }
}