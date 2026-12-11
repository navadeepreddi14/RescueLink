package com.rescuelink.tracking.repository;

import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.tracking.entity.LocationUpdate;

public interface LocationUpdateRepository
        extends JpaRepository<LocationUpdate, Long> {

    Optional<LocationUpdate>
        findFirstByAssignment_IdOrderByRecordedAtDescIdDesc(
            Long assignmentId);

    Page<LocationUpdate>
        findByAssignment_IdOrderByRecordedAtDescIdDesc(
            Long assignmentId,
            Pageable pageable);

    long countByRecordedAtBefore(LocalDateTime cutoff);
}