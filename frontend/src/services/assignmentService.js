import axiosInstance from "../api/axiosInstance";

export async function getAvailableRequests() {

    const response = await axiosInstance.get(
        "/mechanics/requests"
    );

    return response.data;
}

export async function acceptRequest(requestId) {

    const response = await axiosInstance.post(
        `/assistance/requests/${requestId}/accept`
    );

    return response.data;
}

export async function getActiveAssignment() {

    const response = await axiosInstance.get(
        "/assignments/active"
    );

    return response.status === 204
        ? null
        : response.data;
}

export async function getAssignment(id) {

    const response = await axiosInstance.get(
        `/assignments/${id}`
    );

    return response.data;
}

export async function getMyAssignments(page = 0, size = 20) {

    const response = await axiosInstance.get(
        "/assignments/my",
        { params: { page, size } }
    );

    return response.data;
}