import api from "./api";

const PreferenceService = {
    getPreferences: async () => {
        const response = await api.get("/preferences");
        return response.data;
    },

    updatePreferences: async (preferences) => {
        const response = await api.put("/preferences", preferences);
        return response.data;
    },
};

export default PreferenceService;