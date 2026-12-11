import axiosInstance from "../api/axiosInstance";

export async function loginUser(credentials) {
    const response = await axiosInstance.post(
        "/auth/login",
        credentials
    );

    return response.data;
}

export async function registerUser(userData) {
    const response = await axiosInstance.post(
        "/auth/register",
        userData
    );

    return response.data;
}

export async function getCurrentUser() {
    const response = await axiosInstance.get(
        "/auth/me"
    );

    return response.data;
}