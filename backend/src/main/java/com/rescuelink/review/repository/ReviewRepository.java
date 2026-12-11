package com.rescuelink.review.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.review.entity.Review;

public interface ReviewRepository
        extends JpaRepository<Review, Long> {

    Optional<Review> findByAssignment_Id(Long assignmentId);

    boolean existsByAssignment_Id(Long assignmentId);

    Page<Review> findByMechanic_IdOrderByCreatedAtDescIdDesc(
            Long mechanicId,
            Pageable pageable);

    long countByMechanic_Id(Long mechanicId);

    @Query("""
        SELECT AVG(r.rating)
        FROM Review r
        WHERE r.mechanic.id = :mechanicId
        """)
    Double findAverageRatingByMechanicId(
            @Param("mechanicId") Long mechanicId);
}