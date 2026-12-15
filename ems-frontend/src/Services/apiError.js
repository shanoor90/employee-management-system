export function getApiErrorMessage(error, fallbackMessage) {
    if (error?.code === "ERR_CANCELED") {
        return "";
    }
    if (!error?.response) {
        return "Cannot connect to backend server (http://localhost:8080). Make sure ems-backend is running.";
    }

    const { status, data } = error.response;
    if (data?.message) {
        return data.message;
    }
    if (status === 401) {
        return "Session expired or unauthorized. Please log in again.";
    }
    if (status === 403) {
        return "Access denied. You do not have permission to perform this action.";
    }
    if (status === 404) {
        return "The requested resource was not found.";
    }
    if (data?.error) {
        return `${fallbackMessage} (${status} ${data.error})`;
    }
    return `${fallbackMessage} (HTTP ${status})`;
}
