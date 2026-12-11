package com.rescuelink.admin.service;

import java.util.EnumSet;
import java.util.List;
import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.admin.dto.AdminUserResponse;
import com.rescuelink.admin.dto.AdminUserUpdateRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;
import com.rescuelink.common.enums.*;
import com.rescuelink.provider.dto.MechanicProfileResponse;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;
import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

@Service
@Transactional(
    isolation = Isolation.READ_COMMITTED
)
public class AdminUserService {

    private static final List<RequestStatus> ACTIVE_REQUESTS =
        List.of(
            RequestStatus.SEARCHING,
            RequestStatus.ASSIGNED
        );

    private static final EnumSet<AssignmentStatus> ACTIVE_ASSIGNMENTS =
        EnumSet.of(
            AssignmentStatus.ACCEPTED,
            AssignmentStatus.EN_ROUTE,
            AssignmentStatus.ARRIVED,
            AssignmentStatus.IN_PROGRESS,
            AssignmentStatus.AWAITING_CONFIRMATION
        );

    private final UserRepository userRepository;

    private final ServiceProviderProfileRepository profileRepository;

    private final AssistanceRequestRepository requestRepository;

    private final ServiceAssignmentRepository assignmentRepository;

    public AdminUserService(
            UserRepository userRepository,
            ServiceProviderProfileRepository profileRepository,
            AssistanceRequestRepository requestRepository,
            ServiceAssignmentRepository assignmentRepository) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.requestRepository = requestRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Transactional(readOnly = true)
    public Page<AdminUserResponse> getUsers(
            Role role,
            AccountStatus status,
            String search,
            int page,
            int size) {

        if (role == Role.ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Administrator accounts cannot be managed here"
            );
        }

        return userRepository.searchUsers(
            Role.ADMIN,
            role,
            status,
            search == null ? "" : search.trim(),
            PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "id")
            )
        ).map(AdminUserResponse::from);
    }

    @Transactional(readOnly = true)
    public AdminUserResponse getUser(Long id) {

        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            ));

        ensureManageable(user);

        return AdminUserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public MechanicProfileResponse getMechanicProfile(
            Long userId) {

        AdminUserResponse user = getUser(userId);

        if (user.role() != Role.MECHANIC) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "User is not a mechanic"
            );
        }

        return profileRepository.findByUser_Id(userId)
            .map(MechanicProfileResponse::from)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Mechanic profile has not been created"
            ));
    }

    public AdminUserResponse updateUser(
            Long id,
            AdminUserUpdateRequest request) {

        User user = findUserForUpdate(id);

        String fullName = request.fullName().trim();

        String email = request.email()
            .trim()
            .toLowerCase(Locale.ROOT);

        String phone = request.phone().trim();

        if (fullName.length() < 2) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Full name must contain at least two characters"
            );
        }

        if (userRepository.existsByEmailAndIdNot(email, id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email is already registered"
            );
        }

        if (userRepository.existsByPhoneAndIdNot(phone, id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Phone number is already registered"
            );
        }

        user.setFullName(fullName);
        user.setEmail(email);
        user.setPhone(phone);

        try {

            return AdminUserResponse.from(
                userRepository.saveAndFlush(user)
            );

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email or phone number is already registered"
            );
        }
    }

    public AdminUserResponse updateStatus(
            Long id,
            AccountStatus status) {

        User user = findUserForUpdate(id);

        if (user.getAccountStatus() == status) {
            return AdminUserResponse.from(user);
        }

        if (status != AccountStatus.ACTIVE) {

            validateNoActiveWork(user);
        }

        user.setAccountStatus(status);

        return AdminUserResponse.from(
            userRepository.saveAndFlush(user)
        );
    }

    public void deleteUser(Long id) {

        updateStatus(id, AccountStatus.DISABLED);
    }

    private User findUserForUpdate(Long id) {

        User user = userRepository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            ));

        ensureManageable(user);

        return user;
    }

    private void ensureManageable(User user) {

        if (user.getRole() == Role.ADMIN) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Administrator accounts cannot be modified here"
            );
        }
    }

    private void validateNoActiveWork(User user) {

        if (user.getRole() == Role.CUSTOMER) {

            boolean hasActiveRequest =
                requestRepository.existsByCustomer_IdAndStatusIn(
                    user.getId(),
                    ACTIVE_REQUESTS
                );

            if (hasActiveRequest) {

                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Customer has an active assistance request"
                );
            }

            boolean hasActiveAssignment =
                assignmentRepository
                    .findFirstByRequest_Customer_IdAndStatusInOrderByAcceptedAtDesc(
                        user.getId(),
                        ACTIVE_ASSIGNMENTS
                    )
                    .isPresent();

            if (hasActiveAssignment) {

                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Customer has an active assignment"
                );
            }
        }

        if (user.getRole() == Role.MECHANIC) {

            ServiceProviderProfile profile =
                profileRepository
                    .findByUserIdForUpdate(user.getId())
                    .orElse(null);

            if (profile == null) {
                return;
            }

            boolean hasActiveAssignment =
                assignmentRepository.existsByMechanic_IdAndStatusIn(
                    profile.getId(),
                    ACTIVE_ASSIGNMENTS
                );

            if (hasActiveAssignment ||
                profile.getAvailabilityStatus()
                    == AvailabilityStatus.BUSY) {

                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Mechanic has an active assignment"
                );
            }

            profile.setAvailabilityStatus(
                AvailabilityStatus.OFFLINE
            );

            profileRepository.saveAndFlush(profile);
        }
    }
}