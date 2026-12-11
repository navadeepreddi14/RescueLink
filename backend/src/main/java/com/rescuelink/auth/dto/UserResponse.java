package com.rescuelink.auth.dto;

import com.rescuelink.common.enums.Role;
import com.rescuelink.common.enums.AccountStatus;
import com.rescuelink.user.entity.User;

public record UserResponse(

    Long id,
    String fullName,
    String email,
    String phone,
    Role role,
    AccountStatus accountStatus

) {

    public static UserResponse from(User user) {

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getAccountStatus()
        );
    }
}