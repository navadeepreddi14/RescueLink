package com.rescuelink;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.Rollback;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.PageRequest;

import static org.junit.jupiter.api.Assertions.*;

import com.rescuelink.common.enums.*;

import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;

import com.rescuelink.tracking.entity.LocationUpdate;
import com.rescuelink.tracking.repository.LocationUpdateRepository;

import com.rescuelink.chat.entity.Message;
import com.rescuelink.chat.repository.MessageRepository;

import com.rescuelink.review.entity.Review;
import com.rescuelink.review.repository.ReviewRepository;

@SpringBootTest
@Transactional
@Rollback
class PersistenceIntegrationTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ServiceProviderProfileRepository providerRepository;

    @Autowired
    private AssistanceRequestRepository requestRepository;

    @Autowired
    private ServiceAssignmentRepository assignmentRepository;

    @Autowired
    private LocationUpdateRepository locationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void testCompletePersistenceFlow() {

        String unique = UUID.randomUUID().toString();

        // STEP 1: CREATE CUSTOMER

        User customer = new User();

        customer.setFullName("Test Customer");
        customer.setEmail("customer-" + unique + "@example.com");
        customer.setPhone("C" + unique.substring(0, 18));
        customer.setPasswordHash("TEST_ONLY_NOT_REAL_PASSWORD");
        customer.setRole(Role.CUSTOMER);
        customer.setAccountStatus(AccountStatus.ACTIVE);

        customer = userRepository.saveAndFlush(customer);

        Long customerId = customer.getId();

        assertNotNull(customerId);

        System.out.println("PASS: Customer created");

        // STEP 2: CREATE MECHANIC

        User mechanic = new User();

        mechanic.setFullName("Test Mechanic");
        mechanic.setEmail("mechanic-" + unique + "@example.com");
        mechanic.setPhone("M" + unique.substring(0, 18));
        mechanic.setPasswordHash("TEST_ONLY_NOT_REAL_PASSWORD");
        mechanic.setRole(Role.MECHANIC);
        mechanic.setAccountStatus(AccountStatus.ACTIVE);

        mechanic = userRepository.saveAndFlush(mechanic);

        Long mechanicUserId = mechanic.getId();

        assertNotNull(mechanicUserId);

        System.out.println("PASS: Mechanic created");

        // STEP 3: CREATE MECHANIC PROFILE

        ServiceProviderProfile provider =
                new ServiceProviderProfile();

        provider.setUser(mechanic);
        provider.setBusinessName("Test Roadside Services");
        provider.setExperienceYears(5);

        provider.setSupportedServices(
                List.of(
                        ServiceType.TYRE_PUNCTURE,
                        ServiceType.BATTERY_JUMPSTART
                )
        );

        provider.setSupportedVehicles(
                List.of(VehicleType.CAR, VehicleType.BIKE)
        );

        provider.setVerificationStatus(
                VerificationStatus.APPROVED
        );

        provider.setAvailabilityStatus(
                AvailabilityStatus.AVAILABLE
        );

        provider.setLatitude(new BigDecimal("17.3850440"));
        provider.setLongitude(new BigDecimal("78.4866710"));
        provider.setServiceRadiusKm(new BigDecimal("10.00"));
        provider.setLastLocationAt(LocalDateTime.now());

        provider = providerRepository.saveAndFlush(provider);

        Long providerId = provider.getId();

        assertNotNull(providerId);

        entityManager.clear();

        provider = providerRepository
                .findByUser_Id(mechanicUserId)
                .orElseThrow();

        assertEquals(
                List.of(
                        ServiceType.TYRE_PUNCTURE,
                        ServiceType.BATTERY_JUMPSTART
                ),
                provider.getSupportedServices()
        );

        assertEquals(
                List.of(VehicleType.CAR, VehicleType.BIKE),
                provider.getSupportedVehicles()
        );

        System.out.println("PASS: Mechanic profile created");
        System.out.println("PASS: JSON mapping verified");

        // STEP 4: CREATE ASSISTANCE REQUEST

        customer = userRepository
                .findById(customerId)
                .orElseThrow();

        AssistanceRequest request =
                new AssistanceRequest();

        request.setRequestReference("RL-" + unique);
        request.setCustomer(customer);
        request.setVehicleType(VehicleType.CAR);
        request.setVehicleNumber("TEST-1234");
        request.setServiceType(ServiceType.BATTERY_JUMPSTART);
        request.setDescription("Test battery breakdown");
        request.setLatitude(new BigDecimal("17.3900000"));
        request.setLongitude(new BigDecimal("78.4900000"));
        request.setAddress("Test Hyderabad Location");
        request.setSearchRadiusKm(new BigDecimal("10.00"));
        request.setEstimatedCost(new BigDecimal("450.00"));
        request.setStatus(RequestStatus.SEARCHING);
        request.setExpiresAt(LocalDateTime.now().plusMinutes(10));

        request = requestRepository.saveAndFlush(request);

        Long requestId = request.getId();

        assertNotNull(requestId);

        assertTrue(
                requestRepository.existsByCustomer_IdAndStatusIn(
                        customerId,
                        List.of(RequestStatus.SEARCHING)
                )
        );

        System.out.println("PASS: Assistance request created");

        // STEP 5: CREATE SERVICE ASSIGNMENT

        ServiceAssignment assignment =
                new ServiceAssignment();

        assignment.setRequest(request);
        assignment.setMechanic(provider);
        assignment.setStatus(AssignmentStatus.ACCEPTED);
        assignment.setDistanceKm(new BigDecimal("3.50"));
        assignment.setEstimatedArrivalMinutes(15);
        assignment.setEstimatedCost(new BigDecimal("450.00"));

        assignment = assignmentRepository.saveAndFlush(assignment);

        Long assignmentId = assignment.getId();

        assertNotNull(assignmentId);

        request.setStatus(RequestStatus.ASSIGNED);

        requestRepository.saveAndFlush(request);

        provider.setAvailabilityStatus(AvailabilityStatus.BUSY);

        providerRepository.saveAndFlush(provider);

        assertTrue(
                assignmentRepository.existsByRequest_Id(requestId)
        );

        System.out.println("PASS: Service assignment created");

        // STEP 6: SAVE LOCATION UPDATE

        LocationUpdate location = new LocationUpdate();

        location.setAssignment(assignment);
        location.setMechanic(provider);
        location.setLatitude(new BigDecimal("17.3870000"));
        location.setLongitude(new BigDecimal("78.4880000"));
        location.setAccuracyMeters(new BigDecimal("5.00"));

        location = locationRepository.saveAndFlush(location);

        assertNotNull(location.getId());

        assertTrue(
                locationRepository
                        .findFirstByAssignment_IdOrderByRecordedAtDescIdDesc(
                                assignmentId
                        )
                        .isPresent()
        );

        System.out.println("PASS: Location update saved");

        // STEP 7: SAVE CHAT MESSAGE

        mechanic = userRepository
                .findById(mechanicUserId)
                .orElseThrow();

        Message message = new Message();

        message.setAssignment(assignment);
        message.setSender(customer);
        message.setReceiver(mechanic);
        message.setClientMessageId(unique);
        message.setContent("My vehicle battery is not working.");
        message.setMessageType(MessageType.TEXT);
        message.setRead(false);

        message = messageRepository.saveAndFlush(message);

        Long messageId = message.getId();

        assertNotNull(messageId);

        assertTrue(
                messageRepository
                        .findBySender_IdAndClientMessageId(
                                customerId,
                                unique
                        )
                        .isPresent()
        );

        System.out.println("PASS: Chat message saved");

        // STEP 8: COMPLETE SERVICE

        Long oldVersion = assignment.getVersion();

        LocalDateTime now = LocalDateTime.now();

        assignment.setStartedAt(now);
        assignment.setArrivedAt(now);
        assignment.setWorkStartedAt(now);
        assignment.setWorkCompletedAt(now);
        assignment.setCompletedAt(now);
        assignment.setStatus(AssignmentStatus.COMPLETED);
        assignment.setFinalCost(new BigDecimal("500.00"));
        assignment.setServiceNotes("Battery jumpstart completed.");

        assignment = assignmentRepository.saveAndFlush(assignment);

        assertTrue(assignment.getVersion() > oldVersion);

        request.setStatus(RequestStatus.COMPLETED);

        requestRepository.saveAndFlush(request);

        provider.setAvailabilityStatus(
                AvailabilityStatus.AVAILABLE
        );

        providerRepository.saveAndFlush(provider);

        System.out.println("PASS: Service completed");
        System.out.println("PASS: Version increment verified");

        // STEP 9: CREATE REVIEW

        Review review = new Review();

        review.setAssignment(assignment);
        review.setCustomer(customer);
        review.setMechanic(provider);
        review.setRating(5);
        review.setComment("Excellent roadside assistance.");

        review = reviewRepository.saveAndFlush(review);

        Long reviewId = review.getId();

        assertNotNull(reviewId);

        System.out.println("PASS: Review created");

        // STEP 10: VERIFY ACTUAL DATABASE RECORDS

        entityManager.flush();
        entityManager.clear();

        User savedCustomer = userRepository
                .findById(customerId)
                .orElseThrow();

        assertEquals(Role.CUSTOMER, savedCustomer.getRole());

        AssistanceRequest savedRequest =
                requestRepository.findById(requestId)
                        .orElseThrow();

        assertEquals(
                RequestStatus.COMPLETED,
                savedRequest.getStatus()
        );

        ServiceAssignment savedAssignment =
                assignmentRepository.findByRequest_Id(requestId)
                        .orElseThrow();

        assertEquals(
                AssignmentStatus.COMPLETED,
                savedAssignment.getStatus()
        );

        assertEquals(
                new BigDecimal("500.00"),
                savedAssignment.getFinalCost()
        );

        LocationUpdate savedLocation =
                locationRepository
                        .findFirstByAssignment_IdOrderByRecordedAtDescIdDesc(
                                assignmentId
                        )
                        .orElseThrow();

        assertEquals(
                new BigDecimal("17.3870000"),
                savedLocation.getLatitude()
        );

        Message savedMessage =
                messageRepository.findById(messageId)
                        .orElseThrow();

        assertEquals(
                "My vehicle battery is not working.",
                savedMessage.getContent()
        );

        Review savedReview =
                reviewRepository.findByAssignment_Id(assignmentId)
                        .orElseThrow();

        assertEquals(reviewId, savedReview.getId());

        assertEquals(5, savedReview.getRating());

        assertEquals(
                5.0,
                reviewRepository.findAverageRatingByMechanicId(
                        providerId
                ),
                0.001
        );

        assertEquals(
                1L,
                requestRepository
                        .findByCustomer_IdOrderByCreatedAtDesc(
                                customerId,
                                PageRequest.of(0, 10)
                        )
                        .getTotalElements()
        );

        assertEquals(
                1L,
                messageRepository
                        .findByAssignment_IdOrderBySentAtDescIdDesc(
                                assignmentId,
                                PageRequest.of(0, 10)
                        )
                        .getTotalElements()
        );

        System.out.println("PASS: Database retrieval verified");
        System.out.println("PASS: Pagination verified");
        System.out.println("PASS: Average rating verified");

        System.out.println("========================================");
        System.out.println("ALL SEVEN ENTITY PERSISTENCE CHECKS PASSED");
        System.out.println("TEST TRANSACTION WILL BE ROLLED BACK");
        System.out.println("========================================");
    }
}