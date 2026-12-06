import axios from "axios";

const REST_API_BASE_URL = "http://localhost:8080/api/v1/employees";

export const listEmployees = ({ page = 0, size = 5, search = "" } = {}) =>
    axios.get(REST_API_BASE_URL, {
        params: {
            page,
            size,
            ...(search.trim() ? { search: search.trim() } : {}),
        },
    });

export const getEmployeeById = (id) => axios.get(`${REST_API_BASE_URL}/${id}`);

export const createEmployee = (employee) => axios.post(REST_API_BASE_URL, employee);

export const updateEmployee = (id, employee) =>
    axios.put(`${REST_API_BASE_URL}/${id}`, employee);
export const deleteEmployee =(employeeId) => axios.delete(`${REST_API_BASE_URL}/${employeeId}`);