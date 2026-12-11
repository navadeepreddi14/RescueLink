package com.rescuelink.admin.dto;

import java.time.LocalDateTime;

import com.rescuelink.common.enums.AccountStatus;
import com.rescuelink.common.enums.Role;
import com.rescuelink.user.entity.User;

public record AdminUserResponse(

        Long id,
        String fullName,
        String email,
        String phone,
        Role role,
        AccountStatus accountStatus,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {

    public static AdminUserResponse from(User user) {

        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getAccountStatus(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}