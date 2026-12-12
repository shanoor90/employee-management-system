import axios from "axios";

const AUTH_API_BASE_URL = "http://localhost:8080/api/v1/auth";

export const loginUser = (credentials) =>
    axios.post(`${AUTH_API_BASE_URL}/login`, credentials);

export const registerUser = (payload) =>
    axios.post(`${AUTH_API_BASE_URL}/register`, payload);

export const getCurrentUser = () =>
    axios.get(`${AUTH_API_BASE_URL}/me`);
