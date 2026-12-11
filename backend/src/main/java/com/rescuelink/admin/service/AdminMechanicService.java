package com.rescuelink.admin.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.common.enums.*;
import com.rescuelink.provider.dto.MechanicProfileResponse;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

@Service
@Transactional
public class AdminMechanicService {

    private final ServiceProviderProfileRepository profileRepository;

    public AdminMechanicService(
            ServiceProviderProfileRepository profileRepository) {

        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public List<MechanicProfileResponse> getPendingMechanics() {

        return profileRepository
            .findByVerificationStatus(VerificationStatus.PENDING)
            .stream()
            .map(MechanicProfileResponse::from)
            .toList();
    }

    public MechanicProfileResponse approveMechanic(Long profileId) {

        ServiceProviderProfile profile =
            findPendingProfile(profileId);

        if (profile.getUser().getAccountStatus()
                != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot approve an inactive account");
        }

        profile.setVerificationStatus(
            VerificationStatus.APPROVED);

        profile.setAvailabilityStatus(
            AvailabilityStatus.OFFLINE);

        return MechanicProfileResponse.from(
            profileRepository.saveAndFlush(profile));
    }

    public MechanicProfileResponse rejectMechanic(Long profileId) {

        ServiceProviderProfile profile =
            findPendingProfile(profileId);

        profile.setVerificationStatus(
            VerificationStatus.REJECTED);

        profile.setAvailabilityStatus(
            AvailabilityStatus.OFFLINE);

        return MechanicProfileResponse.from(
            profileRepository.saveAndFlush(profile));
    }

    private ServiceProviderProfile findPendingProfile(
            Long profileId) {

        ServiceProviderProfile profile =
            profileRepository.findById(profileId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Mechanic profile not found"));

        if (profile.getVerificationStatus()
                != VerificationStatus.PENDING) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Only pending profiles can be reviewed");
        }

        if (profile.getAvailabilityStatus()
                == AvailabilityStatus.BUSY) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Mechanic has an active assignment");
        }

        return profile;
    }
}