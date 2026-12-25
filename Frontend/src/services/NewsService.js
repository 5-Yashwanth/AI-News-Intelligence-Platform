import api from "./api";

const getNews = () => api.get("/news");
const getRecommendedNews = () => api.get("/recommendations");
const getNewsById = (id) => api.get(`/news/${id}`);

export default {
    getNews,
    getRecommendedNews,
    getNewsById,
};