import axios from "axios";

const USER_API_BASE_URL = "http://localhost:8080/api/v1/users";

export const listUsers = () => axios.get(USER_API_BASE_URL);

export const createUser = (user) => axios.post(USER_API_BASE_URL, user);

export const updateUserRole = (id, role) =>
    axios.put(`${USER_API_BASE_URL}/${id}/role`, { role });

export const deleteUser = (id) => axios.delete(`${USER_API_BASE_URL}/${id}`);
