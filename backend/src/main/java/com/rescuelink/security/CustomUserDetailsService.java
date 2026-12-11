package com.rescuelink.security;

import java.util.Locale;

import org.springframework.stereotype.Service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;
import com.rescuelink.common.enums.AccountStatus;

@Service
public class CustomUserDetailsService
        implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(
            UserRepository userRepository) {

        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(
            String username)
            throws UsernameNotFoundException {

        String email = username
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                    new UsernameNotFoundException(
                        "Invalid email or password"
                    )
                );

        return org.springframework.security
                .core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .roles(user.getRole().name())
                .disabled(
                    user.getAccountStatus()
                        == AccountStatus.DISABLED
                )
                .accountLocked(
                    user.getAccountStatus()
                        == AccountStatus.SUSPENDED
                )
                .build();
    }
}