package com.rescuelink.assistance.repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.common.enums.RequestStatus;

public interface AssistanceRequestRepository
        extends JpaRepository<AssistanceRequest, Long> {

    Optional<AssistanceRequest> findByRequestReference(
            String requestReference
    );

    boolean existsByRequestReference(
            String requestReference
    );

    Page<AssistanceRequest> findByCustomer_IdOrderByCreatedAtDesc(
            Long customerId,
            Pageable pageable
    );

    boolean existsByCustomer_IdAndStatusIn(
            Long customerId,
            Collection<RequestStatus> statuses
    );

    List<AssistanceRequest> findByStatusAndExpiresAtLessThanEqual(
            RequestStatus status,
            LocalDateTime time
    );

    long countByStatus(RequestStatus status);

    Optional<AssistanceRequest>
        findFirstByCustomer_IdAndStatusInOrderByCreatedAtDesc(
                Long customerId,
                Collection<RequestStatus> statuses
        );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT r FROM AssistanceRequest r
            WHERE r.id = :id
            """)
    Optional<AssistanceRequest> findByIdForUpdate(
            @Param("id") Long id
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT r FROM AssistanceRequest r
            WHERE r.customer.id = :customerId
            AND r.status IN :statuses
            """)
    List<AssistanceRequest> findActiveForUpdate(
            @Param("customerId") Long customerId,
            @Param("statuses") Collection<RequestStatus> statuses
    );

List<AssistanceRequest> findByStatusAndExpiresAtAfterOrderByCreatedAtDesc(
        RequestStatus status,
        LocalDateTime time
);
}