package com.rescuelink.admin.dto;

public record AdminDashboardResponse(

        long totalUsers,

        long totalCustomers,

        long totalMechanics,

        long activeAccounts,

        long suspendedAccounts,

        long disabledAccounts,

        long pendingMechanics,

        long approvedMechanics,

        long availableMechanics,

        long busyMechanics,

        long totalRequests,

        long searchingRequests,

        long assignedRequests,

        long completedRequests,

        long cancelledRequests,

        long expiredRequests,

        long totalAssignments,

        long activeAssignments,

        long completedAssignments,

        long totalReviews

) {
}