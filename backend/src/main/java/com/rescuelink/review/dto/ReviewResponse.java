package com.rescuelink.review.dto;

import java.time.LocalDateTime;

import com.rescuelink.review.entity.Review;

public record ReviewResponse(

        Long id,

        Long assignmentId,

        Long customerId,

        String customerName,

        Long mechanicId,

        Integer rating,

        String comment,

        LocalDateTime createdAt

) {

    public static ReviewResponse from(Review review) {

        return new ReviewResponse(

                review.getId(),

                review.getAssignment().getId(),

                review.getCustomer().getId(),

                review.getCustomer().getFullName(),

                review.getMechanic().getId(),

                review.getRating(),

                review.getComment(),

                review.getCreatedAt()
        );
    }
}