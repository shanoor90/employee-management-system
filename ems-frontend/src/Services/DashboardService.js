import axios from "axios";

const DASHBOARD_API_BASE_URL = "http://localhost:8080/api/v1/dashboard";

export const getDashboardAnalytics = () =>
    axios.get(`${DASHBOARD_API_BASE_URL}/analytics`);
