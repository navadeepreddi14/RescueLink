import axiosInstance from "../api/axiosInstance";

export async function updateLocation(
    assignmentId,
    latitude,
    longitude,
    accuracyMeters = null
) {
    const response = await axiosInstance.post(
        `/assignments/${assignmentId}/locations`,
        {
            assignmentId,
            latitude,
            longitude,
            accuracyMeters
        }
    );

    return response.data;
}

export async function getLatestLocation(assignmentId) {

    const response = await axiosInstance.get(
        `/assignments/${assignmentId}/locations/latest`
    );

    if (response.status === 204) {
        return null;
    }

    return response.data;
}

export async function getLocationHistory(
    assignmentId,
    page = 0,
    size = 30
) {
    const response = await axiosInstance.get(
        `/assignments/${assignmentId}/locations/history`,
        {
            params: { page, size }
        }
    );

    return response.data;
}