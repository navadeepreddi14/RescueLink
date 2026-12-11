package com.rescuelink.auth.dto;

import jakarta.validation.constraints.*;

public record LoginRequest(

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Size(max = 150)
    String email,

    @NotBlank(message = "Password is required")
    @Size(max = 72)
    String password

) {}