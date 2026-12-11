package com.rescuelink.admin.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rescuelink.admin.dto.AdminDashboardResponse;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;
import com.rescuelink.common.enums.*;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;
import com.rescuelink.review.repository.ReviewRepository;
import com.rescuelink.user.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class AdminDashboardService {

    private final UserRepository userRepository;

    private final ServiceProviderProfileRepository profileRepository;

    private final AssistanceRequestRepository requestRepository;

    private final ServiceAssignmentRepository assignmentRepository;

    private final ReviewRepository reviewRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            ServiceProviderProfileRepository profileRepository,
            AssistanceRequestRepository requestRepository,
            ServiceAssignmentRepository assignmentRepository,
            ReviewRepository reviewRepository) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.requestRepository = requestRepository;
        this.assignmentRepository = assignmentRepository;
        this.reviewRepository = reviewRepository;
    }

    public AdminDashboardResponse getDashboard() {

        long activeAssignments =

            assignmentRepository.countByStatus(
                AssignmentStatus.ACCEPTED
            )

            + assignmentRepository.countByStatus(
                AssignmentStatus.EN_ROUTE
            )

            + assignmentRepository.countByStatus(
                AssignmentStatus.ARRIVED
            )

            + assignmentRepository.countByStatus(
                AssignmentStatus.IN_PROGRESS
            )

            + assignmentRepository.countByStatus(
                AssignmentStatus.AWAITING_CONFIRMATION
            );

        return new AdminDashboardResponse(

            userRepository.count(),

            userRepository.countByRole(Role.CUSTOMER),

            userRepository.countByRole(Role.MECHANIC),

            userRepository.countByAccountStatus(
                AccountStatus.ACTIVE
            ),

            userRepository.countByAccountStatus(
                AccountStatus.SUSPENDED
            ),

            userRepository.countByAccountStatus(
                AccountStatus.DISABLED
            ),

            profileRepository.findByVerificationStatus(
                VerificationStatus.PENDING
            ).size(),

            profileRepository.findByVerificationStatus(
                VerificationStatus.APPROVED
            ).size(),

            profileRepository
                .findByVerificationStatusAndAvailabilityStatus(
                    VerificationStatus.APPROVED,
                    AvailabilityStatus.AVAILABLE
                ).size(),

            profileRepository
                .findByVerificationStatusAndAvailabilityStatus(
                    VerificationStatus.APPROVED,
                    AvailabilityStatus.BUSY
                ).size(),

            requestRepository.count(),

            requestRepository.countByStatus(
                RequestStatus.SEARCHING
            ),

            requestRepository.countByStatus(
                RequestStatus.ASSIGNED
            ),

            requestRepository.countByStatus(
                RequestStatus.COMPLETED
            ),

            requestRepository.countByStatus(
                RequestStatus.CANCELLED
            ),

            requestRepository.countByStatus(
                RequestStatus.EXPIRED
            ),

            assignmentRepository.count(),

            activeAssignments,

            assignmentRepository.countByStatus(
                AssignmentStatus.COMPLETED
            ),

            reviewRepository.count()
        );
    }
}