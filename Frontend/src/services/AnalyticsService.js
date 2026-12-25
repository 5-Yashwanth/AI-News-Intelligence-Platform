import api from "./api";

const getAnalytics = () => api.get("/analytics");

export default {
    getAnalytics,
};