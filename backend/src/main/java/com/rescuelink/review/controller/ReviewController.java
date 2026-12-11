package com.rescuelink.review.controller;

import java.time.LocalDateTime;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import com.rescuelink.review.dto.ReviewRequest;
import com.rescuelink.review.dto.ReviewResponse;

import com.rescuelink.review.service.ReviewService;

@RestController
@RequestMapping("/api/v1")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(

            ReviewService reviewService) {

        this.reviewService = reviewService;
    }


    @PostMapping("/assignments/{id}/reviews")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ReviewResponse> createReview(

            @PathVariable Long id,

            @Valid @RequestBody ReviewRequest request,

            Authentication authentication) {

        Long customerId =

                Long.valueOf(authentication.getName());

        ReviewResponse response =

                reviewService.createReview(

                        customerId,

                        id,

                        request
                );

        return ResponseEntity

                .status(HttpStatus.CREATED)

                .body(response);
    }


    @GetMapping("/assignments/{id}/reviews")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'MECHANIC')")
    public ResponseEntity<ReviewResponse> getAssignmentReview(

            @PathVariable Long id,

            Authentication authentication) {

        Long userId =

                Long.valueOf(authentication.getName());

        ReviewResponse response =

                reviewService.getAssignmentReview(

                        userId,

                        id
                );

        if (response == null) {

            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(response);
    }


    @GetMapping("/mechanics/{id}/reviews")
    @PreAuthorize("isAuthenticated()")
    public Page<PublicReviewResponse> getMechanicReviews(

            @PathVariable Long id,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size) {

        return reviewService

                .getMechanicReviews(id, page, size)

                .map(review -> new PublicReviewResponse(

                        review.rating(),

                        review.comment(),

                        review.createdAt()
                ));
    }


    public record PublicReviewResponse(

            Integer rating,

            String comment,

            LocalDateTime createdAt

    ) {
    }
}