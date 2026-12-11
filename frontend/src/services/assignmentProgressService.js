import axiosInstance from "../api/axiosInstance";

export async function startTravel(assignmentId) {

    const response = await axiosInstance.patch(
        `/assignments/${assignmentId}/start-travel`
    );

    return response.data;
}

export async function arrive(assignmentId) {

    const response = await axiosInstance.patch(
        `/assignments/${assignmentId}/arrive`
    );

    return response.data;
}

export async function startService(assignmentId) {

    const response = await axiosInstance.patch(
        `/assignments/${assignmentId}/start-service`
    );

    return response.data;
}

export async function completeWork(
    assignmentId,
    finalCost,
    serviceNotes
) {

    const response = await axiosInstance.patch(
        `/assignments/${assignmentId}/complete-work`,
        {
            finalCost,
            serviceNotes
        }
    );

    return response.data;
}

export async function confirmCompletion(assignmentId) {

    const response = await axiosInstance.patch(
        `/assignments/${assignmentId}/confirm-completion`
    );

    return response.data;
}