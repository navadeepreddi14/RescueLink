package com.rescuelink.provider.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.common.enums.*;
import com.rescuelink.provider.dto.*;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;
import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

@Service
@Transactional
public class MechanicProfileService {

    private final ServiceProviderProfileRepository profileRepository;
    private final UserRepository userRepository;

    public MechanicProfileService(
            ServiceProviderProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public MechanicProfileResponse createProfile(
            Long userId,
            MechanicProfileRequest request) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole() != Role.MECHANIC ||
                user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only active mechanics can create profiles");
        }

        if (profileRepository.existsByUser_Id(userId)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Mechanic profile already exists");
        }

        ServiceProviderProfile profile =
            new ServiceProviderProfile();

        profile.setUser(user);
        applyProfileDetails(profile, request);

        profile.setVerificationStatus(
            VerificationStatus.PENDING);

        profile.setAvailabilityStatus(
            AvailabilityStatus.OFFLINE);

        try {
            return MechanicProfileResponse.from(
                profileRepository.saveAndFlush(profile));
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Unable to create duplicate mechanic profile");
        }
    }

    @Transactional(readOnly = true)
    public MechanicProfileResponse getProfile(Long userId) {

        return MechanicProfileResponse.from(
            findProfile(userId));
    }

    public MechanicProfileResponse updateProfile(
            Long userId,
            MechanicProfileRequest request) {

        ServiceProviderProfile profile = findProfile(userId);

        ensureNotBusy(profile);

        applyProfileDetails(profile, request);

        profile.setVerificationStatus(
            VerificationStatus.PENDING);

        profile.setAvailabilityStatus(
            AvailabilityStatus.OFFLINE);

        return MechanicProfileResponse.from(
            profileRepository.saveAndFlush(profile));
    }

    public MechanicProfileResponse updateAvailability(
            Long userId,
            AvailabilityRequest request) {

        ServiceProviderProfile profile = findProfile(userId);

        ensureNotBusy(profile);

        if (request.availabilityStatus()
                == AvailabilityStatus.BUSY) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "BUSY status is managed by the assignment system");
        }

        if (request.availabilityStatus()
                == AvailabilityStatus.AVAILABLE) {

            if (profile.getVerificationStatus()
                    != VerificationStatus.APPROVED) {

                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Mechanic profile must be approved");
            }

            if (profile.getLatitude() == null ||
                    profile.getLongitude() == null ||
                    profile.getLastLocationAt() == null) {

                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Update your location before becoming available");
            }
        }

        profile.setAvailabilityStatus(
            request.availabilityStatus());

        return MechanicProfileResponse.from(
            profileRepository.saveAndFlush(profile));
    }

    public MechanicProfileResponse updateLocation(
            Long userId,
            LocationRequest request) {

        ServiceProviderProfile profile = findProfile(userId);

        profile.setLatitude(request.latitude());
        profile.setLongitude(request.longitude());
        profile.setLastLocationAt(LocalDateTime.now());

        return MechanicProfileResponse.from(
            profileRepository.saveAndFlush(profile));
    }

    private ServiceProviderProfile findProfile(Long userId) {

        return profileRepository.findByUser_Id(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Mechanic profile not found"));
    }

    private void ensureNotBusy(ServiceProviderProfile profile) {

        if (profile.getAvailabilityStatus()
                == AvailabilityStatus.BUSY) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot modify profile during an active assignment");
        }
    }

    private void applyProfileDetails(
            ServiceProviderProfile profile,
            MechanicProfileRequest request) {

        profile.setBusinessName(
            request.businessName().trim());

        profile.setExperienceYears(
            request.experienceYears());

        profile.setSupportedServices(
            new ArrayList<>(new LinkedHashSet<>(
                request.supportedServices())));

        profile.setSupportedVehicles(
            new ArrayList<>(new LinkedHashSet<>(
                request.supportedVehicles())));

        profile.setServiceRadiusKm(
            request.serviceRadiusKm());
    }
}