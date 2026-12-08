export function getApiErrorMessage(error, fallbackMessage) {
    if (!error?.response) {
        return "Cannot connect to backend server (http://localhost:8080). Make sure ems-backend is running.";
    }

    const { status, data } = error.response;
    if (data?.message) {
        return data.message;
    }
    if (status === 404) {
        return "Endpoint not found (404). Please restart ems-backend so the latest API routes are loaded.";
    }
    if (data?.error) {
        return `${fallbackMessage} (${status} ${data.error})`;
    }
    return `${fallbackMessage} (HTTP ${status})`;
}
