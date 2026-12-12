import axios from "axios";

const AUTH_STORAGE_KEY = "ems_auth";

export function getStoredAuth() {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function setStoredAuth(authData) {
    if (!authData) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return;
    }
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

export function clearStoredAuth() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
}

axios.interceptors.request.use(
    (config) => {
        const stored = getStoredAuth();
        if (stored?.token) {
            config.headers = config.headers ?? {};
            config.headers.Authorization = `Bearer ${stored.token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const requestUrl = error?.config?.url ?? "";
        const isLoginRequest = requestUrl.includes("/api/v1/auth/login");

        if (status === 401 && !isLoginRequest) {
            clearStoredAuth();
            window.dispatchEvent(new Event("auth:unauthorized"));
        }
        return Promise.reject(error);
    }
);
