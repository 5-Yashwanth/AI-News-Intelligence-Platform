import axios from "axios";

const API_URL = "http://localhost:8080/bookmarks";

// ==========================================
// Add Bookmark
// ==========================================

const saveBookmark = (newsId) => {

    const token = localStorage.getItem("token");

    return axios.post(
        `${API_URL}/${newsId}`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};


// ==========================================
// Remove Bookmark
// ==========================================

const removeBookmark = (newsId) => {

    const token = localStorage.getItem("token");

    return axios.delete(
        `${API_URL}/${newsId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};


// ==========================================
// Get Bookmarks
// ==========================================

const getBookmarks = () => {

    const token = localStorage.getItem("token");

    return axios.get(
        API_URL,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};


export default {
    saveBookmark,
    removeBookmark,
    getBookmarks
};