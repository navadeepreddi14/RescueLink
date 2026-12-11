package com.rescuelink.admin.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.admin.service.AdminMechanicService;
import com.rescuelink.provider.dto.MechanicProfileResponse;

@RestController
@RequestMapping("/api/v1/admin/mechanics")
@PreAuthorize("hasRole('ADMIN')")
public class AdminMechanicController {

    private final AdminMechanicService adminService;

    public AdminMechanicController(
            AdminMechanicService adminService) {

        this.adminService = adminService;
    }

    @GetMapping("/pending")
    public ResponseEntity<List<MechanicProfileResponse>>
            getPendingMechanics() {

        return ResponseEntity.ok(
            adminService.getPendingMechanics());
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<MechanicProfileResponse> approveMechanic(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            adminService.approveMechanic(id));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<MechanicProfileResponse> rejectMechanic(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            adminService.rejectMechanic(id));
    }
}