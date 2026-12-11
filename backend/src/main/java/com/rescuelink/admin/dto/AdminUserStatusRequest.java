package com.rescuelink.admin.dto;

import jakarta.validation.constraints.NotNull;

import com.rescuelink.common.enums.AccountStatus;

public record AdminUserStatusRequest(

        @NotNull
        AccountStatus status

) {
}