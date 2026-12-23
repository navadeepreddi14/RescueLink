import axios from "axios";
import { getToken, removeToken } from "../utils/tokenStorage";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
});

axiosInstance.interceptors.request.use(
    (config) => {
        const token = getToken();

        const isPublicAuthRequest =
            config.url === "/auth/login" ||
            config.url === "/auth/register";

        // Auth requests may need extra time when the free backend wakes up.
        if (isPublicAuthRequest) {
            config.timeout = 90000;
        }

        if (token && !isPublicAuthRequest) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;

        const isPublicAuthRequest =
            error.config?.url === "/auth/login" ||
            error.config?.url === "/auth/register";

        if (status === 401 && !isPublicAuthRequest) {
            const requestToken =
                error.config?.headers?.Authorization;

            const currentToken = getToken();

            if (
                currentToken &&
                requestToken === `Bearer ${currentToken}`
            ) {
                removeToken();

                window.dispatchEvent(
                    new Event("rescuelink:unauthorized")
                );
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;