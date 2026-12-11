import axiosInstance from "../api/axiosInstance";

export async function findNearbyMechanics(data) {

    const response = await axiosInstance.get(
        "/mechanics/nearby",
        { params: data }
    );

    return response.data;
}

export async function estimateAssistance(data) {

    const response = await axiosInstance.post(
        "/assistance/estimate",
        data
    );

    return response.data;
}

export async function createAssistanceRequest(data) {

    const response = await axiosInstance.post(
        "/assistance/requests",
        data
    );

    return response.data;
}

export async function getActiveRequest() {

    const response = await axiosInstance.get(
        "/assistance/requests/active"
    );

    return response.status === 204
        ? null
        : response.data;
}

export async function getMyRequests(page = 0, size = 20) {

    const response = await axiosInstance.get(
        "/assistance/requests/my",
        {
            params: { page, size }
        }
    );

    return response.data;
}

export async function getAssistanceRequest(id) {

    const response = await axiosInstance.get(
        `/assistance/requests/${id}`
    );

    return response.data;
}

export async function cancelAssistanceRequest(id, reason) {

    const response = await axiosInstance.patch(
        `/assistance/requests/${id}/cancel`,
        { reason }
    );

    return response.data;
}