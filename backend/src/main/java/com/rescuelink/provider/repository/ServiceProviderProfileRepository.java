package com.rescuelink.provider.repository;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.rescuelink.common.enums.AvailabilityStatus;
import com.rescuelink.common.enums.VerificationStatus;
import com.rescuelink.provider.entity.ServiceProviderProfile;

public interface ServiceProviderProfileRepository
        extends JpaRepository<ServiceProviderProfile, Long> {

    Optional<ServiceProviderProfile> findByUser_Id(Long userId);

    boolean existsByUser_Id(Long userId);

    List<ServiceProviderProfile> findByVerificationStatus(
            VerificationStatus status
    );

    List<ServiceProviderProfile>
        findByVerificationStatusAndAvailabilityStatus(
                VerificationStatus verificationStatus,
                AvailabilityStatus availabilityStatus
        );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p FROM ServiceProviderProfile p
            WHERE p.user.id = :userId
            """)
    Optional<ServiceProviderProfile> findByUserIdForUpdate(
            @Param("userId") Long userId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p FROM ServiceProviderProfile p
            WHERE p.id = :id
            """)
    Optional<ServiceProviderProfile> findByIdForUpdate(
            @Param("id") Long id
    );
}