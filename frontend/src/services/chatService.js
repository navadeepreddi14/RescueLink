import axiosInstance from "../api/axiosInstance";

export async function getMessages(
    assignmentId,
    page = 0,
    size = 30
) {
    const response = await axiosInstance.get(
        `/assignments/${assignmentId}/messages`,
        {
            params: { page, size }
        }
    );

    return response.data;
}

export async function markMessageAsRead(messageId) {

    const response = await axiosInstance.patch(
        `/messages/${messageId}/read`
    );

    return response.data;
}