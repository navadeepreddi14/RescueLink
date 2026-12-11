package com.rescuelink.tracking.service;

import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import org.springframework.http.HttpStatus;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.service.AssignmentAccessService;

import com.rescuelink.common.enums.AssignmentStatus;

import com.rescuelink.notification.service.RealtimeNotificationService;

import com.rescuelink.tracking.dto.LocationUpdateRequest;
import com.rescuelink.tracking.dto.LocationUpdateResponse;

import com.rescuelink.tracking.entity.LocationUpdate;
import com.rescuelink.tracking.repository.LocationUpdateRepository;

@Service
@Transactional
public class LocationTrackingService {


    // MINIMUM INTERVAL BETWEEN LOCATION UPDATES

    private static final int MIN_UPDATE_INTERVAL_SECONDS = 3;


    // DEPENDENCIES

    private final LocationUpdateRepository locationRepository;

    private final AssignmentAccessService accessService;

    private final RealtimeNotificationService notificationService;


    // CONSTRUCTOR INJECTION

    public LocationTrackingService(

            LocationUpdateRepository locationRepository,

            AssignmentAccessService accessService,

            RealtimeNotificationService notificationService) {

        this.locationRepository = locationRepository;

        this.accessService = accessService;

        this.notificationService = notificationService;
    }


    // =============================================
    // UPDATE MECHANIC LOCATION
    // =============================================

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LocationUpdateResponse updateLocation(

            Long mechanicUserId,

            LocationUpdateRequest dto) {


        // STEP 1: LOCK ASSIGNMENT

        ServiceAssignment assignment =

                accessService.lockAssignment(

                        dto.assignmentId()
                );


        // STEP 2: VALIDATE MECHANIC OWNERSHIP

        if (!accessService.isMechanic(

                assignment,

                mechanicUserId)) {

            throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Assignment not found"
            );
        }


        // STEP 3: VALIDATE TRACKING STATUS

        requireTrackingAllowed(assignment);


        // STEP 4: FIND PREVIOUS LOCATION UPDATE

        var previous = locationRepository

                .findFirstByAssignment_IdOrderByRecordedAtDescIdDesc(

                        assignment.getId()
                );


        // STEP 5: RESTRICT EXCESSIVE LOCATION UPDATES

        if (previous.isPresent()) {

            LocalDateTime minimumTime =

                    previous.get()

                            .getRecordedAt()

                            .plusSeconds(
                                    MIN_UPDATE_INTERVAL_SECONDS
                            );

            if (LocalDateTime.now().isBefore(minimumTime)) {

                throw new ResponseStatusException(

                        HttpStatus.TOO_MANY_REQUESTS,

                        "Location updates are too frequent"
                );
            }
        }


        // STEP 6: CREATE LOCATION ENTITY

        LocationUpdate location = new LocationUpdate();


        // STEP 7: SET ASSIGNMENT

        location.setAssignment(
                assignment
        );


        // STEP 8: SET ASSIGNED MECHANIC

        location.setMechanic(

                assignment.getMechanic()
        );


        // STEP 9: SET GPS COORDINATES

        location.setLatitude(

                dto.latitude()
        );

        location.setLongitude(

                dto.longitude()
        );

        location.setAccuracyMeters(

                dto.accuracyMeters()
        );


        // STEP 10: SAVE LOCATION IN MYSQL

        LocationUpdate saved =

                locationRepository.saveAndFlush(
                        location
                );


        // STEP 11: GET ASSIGNED CUSTOMER ID

        Long customerId = assignment

                .getRequest()

                .getCustomer()

                .getId();


        // STEP 12: PUBLISH REAL-TIME NOTIFICATION
        // ACTUAL DELIVERY OCCURS AFTER COMMIT

        notificationService.notifyUser(

                customerId,

                "/queue/location-updates",

                "LOCATION_UPDATED",

                assignment.getId(),

                "Mechanic location updated"
        );


        // STEP 13: RETURN RESPONSE DTO

        return LocationUpdateResponse.from(saved);
    }


    // =============================================
    // GET LATEST MECHANIC LOCATION
    // =============================================

    @Transactional(readOnly = true)
    public LocationUpdateResponse getLatestLocation(

            Long customerId,

            Long assignmentId) {


        // STEP 1: FIND ASSIGNMENT

        ServiceAssignment assignment =

                accessService.requireAssignment(

                        assignmentId
                );


        // STEP 2: VALIDATE CUSTOMER OWNERSHIP

        requireCustomer(

                assignment,

                customerId
        );


        // STEP 3: VALIDATE TRACKING STATUS

        requireTrackingAllowed(assignment);


        // STEP 4: RETURN MOST RECENT LOCATION

        return locationRepository

                .findFirstByAssignment_IdOrderByRecordedAtDescIdDesc(

                        assignmentId
                )

                .map(LocationUpdateResponse::from)

                .orElse(null);
    }


    // =============================================
    // GET PAGINATED LOCATION HISTORY
    // =============================================

    @Transactional(readOnly = true)
    public Page<LocationUpdateResponse> getLocationHistory(

            Long customerId,

            Long assignmentId,

            int page,

            int size) {


        // STEP 1: VALIDATE PAGINATION PARAMETERS

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(

                    HttpStatus.BAD_REQUEST,

                    "Invalid pagination parameters"
            );
        }


        // STEP 2: FIND ASSIGNMENT

        ServiceAssignment assignment =

                accessService.requireAssignment(

                        assignmentId
                );


        // STEP 3: VALIDATE CUSTOMER OWNERSHIP

        requireCustomer(

                assignment,

                customerId
        );


        // STEP 4: VALIDATE TRACKING STATUS

        requireTrackingAllowed(assignment);


        // STEP 5: FETCH LOCATION HISTORY

        return locationRepository

                .findByAssignment_IdOrderByRecordedAtDescIdDesc(

                        assignmentId,

                        PageRequest.of(page, size)
                )

                .map(LocationUpdateResponse::from);
    }


    // =============================================
    // VALIDATE CUSTOMER OWNERSHIP
    // =============================================

    private void requireCustomer(

            ServiceAssignment assignment,

            Long customerId) {

        if (!accessService.isCustomer(

                assignment,

                customerId)) {

            throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Assignment not found"
            );
        }
    }


    // =============================================
    // VALIDATE TRACKING LIFECYCLE
    // PHASE 10 - UPDATED BUSINESS RULE
    // =============================================

    private void requireTrackingAllowed(

            ServiceAssignment assignment) {

        if (assignment.getStatus()
                != AssignmentStatus.EN_ROUTE) {

            throw new ResponseStatusException(

                    HttpStatus.CONFLICT,

                    "Live tracking is available only while travelling"
            );
        }
    }
}