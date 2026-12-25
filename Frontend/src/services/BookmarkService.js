import api from "./api";

const saveBookmark = (newsId) => api.post(`/bookmarks/${newsId}`, {});
const removeBookmark = (newsId) => api.delete(`/bookmarks/${newsId}`);
const getBookmarks = () => api.get("/bookmarks");

export default {
    saveBookmark,
    removeBookmark,
    getBookmarks,
};