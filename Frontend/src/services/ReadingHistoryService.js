import api from "./api";

const saveHistory = (newsId) => api.post(`/history/${newsId}`, {});
const getHistory = () => api.get("/history");

export default {
    saveHistory,
    getHistory,
};