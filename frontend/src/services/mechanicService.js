import axiosInstance from "../api/axiosInstance";

export async function createMechanicProfile(data) {
    const response = await axiosInstance.post(
        "/mechanics/profile",
        data
    );

    return response.data;
}

export async function getMechanicProfile() {
    const response = await axiosInstance.get(
        "/mechanics/profile"
    );

    return response.data;
}

export async function updateMechanicProfile(data) {
    const response = await axiosInstance.put(
        "/mechanics/profile",
        data
    );

    return response.data;
}

export async function updateMechanicAvailability(status) {
    const response = await axiosInstance.patch(
        "/mechanics/availability",
        {
            availabilityStatus: status
        }
    );

    return response.data;
}

export async function updateMechanicLocation(latitude, longitude) {
    const response = await axiosInstance.patch(
        "/mechanics/location",
        {
            latitude,
            longitude
        }
    );

    return response.data;
}