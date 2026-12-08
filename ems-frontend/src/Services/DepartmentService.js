import axios from "axios";

const DEPARTMENT_API_BASE_URL = "http://localhost:8080/api/v1/departments";

export const listDepartments = () => axios.get(DEPARTMENT_API_BASE_URL);

export const getDepartmentById = (id) => axios.get(`${DEPARTMENT_API_BASE_URL}/${id}`);

export const createDepartment = (department) => axios.post(DEPARTMENT_API_BASE_URL, department);

export const updateDepartment = (id, department) =>
    axios.put(`${DEPARTMENT_API_BASE_URL}/${id}`, department);

export const deleteDepartment = (id) => axios.delete(`${DEPARTMENT_API_BASE_URL}/${id}`);

export const getDepartmentEmployees = (id) =>
    axios.get(`${DEPARTMENT_API_BASE_URL}/${id}/employees`);
