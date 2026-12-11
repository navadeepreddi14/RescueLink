import axiosInstance from "../api/axiosInstance";

// DASHBOARD STATISTICS

export async function getAdminDashboard() {
    const response = await axiosInstance.get(
        "/admin/dashboard"
    );

    return response.data;
}

// USER ADMINISTRATION

export async function getAdminUsers(params = {}) {
    const response = await axiosInstance.get(
        "/admin/users",
        { params }
    );

    return response.data;
}

export async function getAdminUser(id) {
    const response = await axiosInstance.get(
        `/admin/users/${id}`
    );

    return response.data;
}

export async function updateAdminUser(id, data) {
    const response = await axiosInstance.put(
        `/admin/users/${id}`,
        data
    );

    return response.data;
}

export async function updateAdminUserStatus(id, status) {
    const response = await axiosInstance.patch(
        `/admin/users/${id}/status`,
        { status }
    );

    return response.data;
}

export async function deleteAdminUser(id) {
    await axiosInstance.delete(
        `/admin/users/${id}`
    );
}

// MECHANIC PROFILE

export async function getAdminMechanicProfile(userId) {
    const response = await axiosInstance.get(
        `/admin/users/${userId}/mechanic-profile`
    );

    return response.data;
}

// EXISTING MECHANIC APPROVAL FUNCTIONALITY

export async function getPendingMechanics() {
    const response = await axiosInstance.get(
        "/admin/mechanics/pending"
    );

    return response.data;
}

export async function approveMechanic(profileId) {
    const response = await axiosInstance.patch(
        `/admin/mechanics/${profileId}/approve`
    );

    return response.data;
}

export async function rejectMechanic(profileId) {
    const response = await axiosInstance.patch(
        `/admin/mechanics/${profileId}/reject`
    );

    return response.data;
}