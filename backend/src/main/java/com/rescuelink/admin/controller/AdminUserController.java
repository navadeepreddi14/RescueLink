package com.rescuelink.admin.controller;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.admin.dto.*;
import com.rescuelink.admin.service.AdminUserService;
import com.rescuelink.common.enums.AccountStatus;
import com.rescuelink.common.enums.Role;
import com.rescuelink.provider.dto.MechanicProfileResponse;

@RestController
@RequestMapping("/api/v1/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(
            AdminUserService adminUserService) {

        this.adminUserService = adminUserService;
    }

    @GetMapping
    public ResponseEntity<Page<AdminUserResponse>> getUsers(

            @RequestParam(required = false)
            Role role,

            @RequestParam(required = false)
            AccountStatus status,

            @RequestParam(defaultValue = "")
            String search,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size) {

        return ResponseEntity.ok(
            adminUserService.getUsers(
                role,
                status,
                search,
                page,
                size
            )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminUserResponse> getUser(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            adminUserService.getUser(id)
        );
    }

    @GetMapping("/{id}/mechanic-profile")
    public ResponseEntity<MechanicProfileResponse>
            getMechanicProfile(@PathVariable Long id) {

        return ResponseEntity.ok(
            adminUserService.getMechanicProfile(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminUserResponse> updateUser(

            @PathVariable Long id,

            @Valid @RequestBody
            AdminUserUpdateRequest request) {

        return ResponseEntity.ok(
            adminUserService.updateUser(id, request)
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AdminUserResponse> updateStatus(

            @PathVariable Long id,

            @Valid @RequestBody
            AdminUserStatusRequest request) {

        return ResponseEntity.ok(
            adminUserService.updateStatus(
                id,
                request.status()
            )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long id) {

        adminUserService.deleteUser(id);

        return ResponseEntity.noContent().build();
    }
}