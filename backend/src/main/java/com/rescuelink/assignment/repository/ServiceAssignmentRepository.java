package com.rescuelink.assignment.repository;

import java.util.Collection;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.common.enums.AssignmentStatus;

public interface ServiceAssignmentRepository
        extends JpaRepository<ServiceAssignment, Long> {

    Optional<ServiceAssignment> findByRequest_Id(Long requestId);

    boolean existsByRequest_Id(Long requestId);

    boolean existsByMechanic_IdAndStatusIn(
            Long mechanicId,
            Collection<AssignmentStatus> statuses
    );

    Page<ServiceAssignment> findByMechanic_IdOrderByAcceptedAtDesc(
            Long mechanicId,
            Pageable pageable
    );

    long countByStatus(AssignmentStatus status);

    Optional<ServiceAssignment>
        findFirstByMechanic_User_IdAndStatusInOrderByAcceptedAtDesc(
                Long userId,
                Collection<AssignmentStatus> statuses
        );

    Optional<ServiceAssignment>
        findFirstByRequest_Customer_IdAndStatusInOrderByAcceptedAtDesc(
                Long customerId,
                Collection<AssignmentStatus> statuses
        );

    Page<ServiceAssignment>
        findByRequest_Customer_IdOrderByAcceptedAtDesc(
                Long customerId,
                Pageable pageable
        );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT a FROM ServiceAssignment a
            WHERE a.id = :id
            """)
    Optional<ServiceAssignment> findByIdForUpdate(
            @Param("id") Long id
    );
}