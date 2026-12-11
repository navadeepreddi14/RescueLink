package com.rescuelink.review.service;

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

import com.rescuelink.review.dto.ReviewRequest;
import com.rescuelink.review.dto.ReviewResponse;

import com.rescuelink.review.entity.Review;
import com.rescuelink.review.repository.ReviewRepository;

import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

@Service
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;

    private final AssignmentAccessService accessService;

    private final ServiceProviderProfileRepository profileRepository;

    public ReviewService(

            ReviewRepository reviewRepository,

            AssignmentAccessService accessService,

            ServiceProviderProfileRepository profileRepository) {

        this.reviewRepository = reviewRepository;

        this.accessService = accessService;

        this.profileRepository = profileRepository;
    }


    // CREATE REVIEW

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReviewResponse createReview(

            Long customerId,

            Long assignmentId,

            ReviewRequest dto) {

        ServiceAssignment assignment =

                accessService.lockAssignment(
                        assignmentId
                );

        if (!accessService.isCustomer(

                assignment,

                customerId)) {

            throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Assignment not found"
            );
        }

        if (assignment.getStatus()
                != AssignmentStatus.COMPLETED) {

            throw new ResponseStatusException(

                    HttpStatus.CONFLICT,

                    "Only completed assignments can be reviewed"
            );
        }

        if (reviewRepository.existsByAssignment_Id(
                assignmentId)) {

            throw new ResponseStatusException(

                    HttpStatus.CONFLICT,

                    "This assignment has already been reviewed"
            );
        }

        Review review = new Review();

        review.setAssignment(assignment);

        review.setCustomer(
                assignment.getRequest().getCustomer()
        );

        review.setMechanic(
                assignment.getMechanic()
        );

        review.setRating(dto.rating());

        review.setComment(

                dto.comment() == null

                        ? null

                        : dto.comment().trim()
        );

        return ReviewResponse.from(

                reviewRepository.saveAndFlush(review)
        );
    }


    // GET ASSIGNMENT REVIEW

    @Transactional(readOnly = true)
    public ReviewResponse getAssignmentReview(

            Long userId,

            Long assignmentId) {

        ServiceAssignment assignment =

                accessService.requireAssignment(
                        assignmentId
                );

        accessService.requireParticipant(

                assignment,

                userId
        );

        return reviewRepository

                .findByAssignment_Id(assignmentId)

                .map(ReviewResponse::from)

                .orElse(null);
    }


    // GET MECHANIC REVIEWS

    @Transactional(readOnly = true)
    public Page<ReviewResponse> getMechanicReviews(

            Long mechanicId,

            int page,

            int size) {

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(

                    HttpStatus.BAD_REQUEST,

                    "Invalid pagination parameters"
            );
        }

        if (!profileRepository.existsById(mechanicId)) {

            throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Mechanic not found"
            );
        }

        return reviewRepository

                .findByMechanic_IdOrderByCreatedAtDescIdDesc(

                        mechanicId,

                        PageRequest.of(page, size)
                )

                .map(ReviewResponse::from);
    }
}