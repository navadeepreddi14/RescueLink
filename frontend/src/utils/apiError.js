export function getApiError(
    error,
    fallbackMessage = "Something went wrong. Please try again."
) {

    const status = error?.response?.status;

    const data = error?.response?.data;

    const url = error?.config?.url;

    const isLoginRequest = url === "/auth/login";

    const serverMessage =
        typeof data?.message === "string"
            ? data.message.trim()
            : "";

    // Request timeout
    if (
        error?.code === "ECONNABORTED" ||
        error?.code === "ETIMEDOUT"
    ) {
        return "Request timed out. Please try again.";
    }

    // Backend unavailable or network failure
    if (!error?.response) {

        if (
            error?.code === "ERR_NETWORK" ||
            error?.message === "Network Error"
        ) {
            return "Unable to connect to the server. Please try again later.";
        }

        return fallbackMessage;
    }

    // Internal server errors
    if (status >= 500) {
        return "Something went wrong on the server. Please try again later.";
    }

    // Authentication errors
    if (status === 401) {

        if (isLoginRequest) {
            return "Invalid email or password. Please try again.";
        }

        return "Your session has expired or is invalid. Please log in again.";
    }

    // Account suspension, disabled accounts,
    // and authorization errors
    if (status === 403) {

        return serverMessage ||
            "You do not have permission to perform this action.";
    }

    // Form validation errors
    if (status === 400 && data?.errors) {

        const validationMessages = Object
            .values(data.errors)
            .filter(message => typeof message === "string");

        if (validationMessages.length > 0) {
            return validationMessages.join(" ");
        }
    }

    // Resource not found
    if (status === 404) {

        return serverMessage ||
            "The requested resource was not found.";
    }

    // Duplicate records or business conflicts
    if (status === 409) {

        return serverMessage ||
            "This action conflicts with existing data.";
    }

    // Too many requests
    if (status === 429) {
        return "Too many requests. Please try again later.";
    }

    // Other backend error messages
    return serverMessage || fallbackMessage;
}