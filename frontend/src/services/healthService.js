import axiosInstance from "../api/axiosInstance";

export const getHealthStatus = async () => {
    const response = await axiosInstance.get("/health");
    return response.data;
};
