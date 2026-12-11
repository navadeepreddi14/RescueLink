import axiosInstance from "../api/axiosInstance";

export async function createReview(
    assignmentId,
    rating,
    comment
) {

    const response = await axiosInstance.post(
        `/assignments/${assignmentId}/reviews`,
        {
            rating,
            comment
        }
    );

    return response.data;
}

export async function getAssignmentReview(assignmentId) {

    const response = await axiosInstance.get(
        `/assignments/${assignmentId}/reviews`
    );

    if (response.status === 204) {
        return null;
    }

    return response.data;
}

export async function getMechanicReviews(
    mechanicId,
    page = 0,
    size = 20
) {

    const response = await axiosInstance.get(
        `/mechanics/${mechanicId}/reviews`,
        {
            params: { page, size }
        }
    );

    return response.data;
}