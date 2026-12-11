package com.rescuelink.config;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import org.springframework.stereotype.Component;

import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.crypto.password.PasswordEncoder;

import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

import com.rescuelink.common.enums.Role;
import com.rescuelink.common.enums.AccountStatus;

@Component
@ConditionalOnProperty(
    name = "rescuelink.admin.enabled",
    havingValue = "true"
)
public class AdminInitializer implements ApplicationRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AdminInitializer.class);

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final String fullName;

    private final String email;

    private final String phone;

    private final String password;

    public AdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,

            @Value("${rescuelink.admin.full-name}")
            String fullName,

            @Value("${rescuelink.admin.email}")
            String email,

            @Value("${rescuelink.admin.phone}")
            String phone,

            @Value("${rescuelink.admin.password}")
            String password) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;

        this.fullName = fullName.trim();

        this.email = email.trim()
                .toLowerCase(Locale.ROOT);

        this.phone = phone.trim();

        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        validateConfiguration();

        var existingUser =
                userRepository.findByEmail(email);

        if (existingUser.isPresent()) {

            User user = existingUser.get();

            if (user.getRole() != Role.ADMIN) {

                throw new IllegalStateException(
                    "Admin initialization rejected: "
                    + "email belongs to a non-admin account"
                );
            }

            logger.info(
                "Admin account already exists. "
                + "Existing account remains unchanged."
            );

            return;
        }

        if (userRepository.existsByPhone(phone)) {

            throw new IllegalStateException(
                "Admin initialization rejected: "
                + "phone number is already registered"
            );
        }

        User admin = new User();

        admin.setFullName(fullName);

        admin.setEmail(email);

        admin.setPhone(phone);

        admin.setPasswordHash(
                passwordEncoder.encode(password)
        );

        admin.setRole(Role.ADMIN);

        admin.setAccountStatus(
                AccountStatus.ACTIVE
        );

        userRepository.saveAndFlush(admin);

        logger.info(
            "Initial administrator account created successfully."
        );
    }

    private void validateConfiguration() {

        if (fullName.length() < 2
                || fullName.length() > 100) {

            throw new IllegalStateException(
                "Invalid administrator full name"
            );
        }

        if (email.isBlank()
                || email.length() > 150
                || !email.matches(
                    "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                )) {

            throw new IllegalStateException(
                "Invalid administrator email configuration"
            );
        }

        if (!phone.matches("^\\+?[0-9]{10,15}$")) {

            throw new IllegalStateException(
                "Invalid administrator phone configuration"
            );
        }

        if (password.isBlank()
                || password.length() < 12
                || password.getBytes(
                    StandardCharsets.UTF_8
                ).length > 72) {

            throw new IllegalStateException(
                "Administrator password must contain "
                + "at least 12 characters "
                + "and no more than 72 UTF-8 bytes"
            );
        }
    }
}