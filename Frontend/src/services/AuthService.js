import api from "./api";

const register = (user) => api.post("/auth/register", user);
const login = (credentials) => api.post("/auth/login", credentials);

export default {
    register,
    login,
};