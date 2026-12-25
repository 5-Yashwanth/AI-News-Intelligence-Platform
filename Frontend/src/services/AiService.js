import api from "./api";

class AiService {
    summarize(article) {
        return api.post("/ai/summarize", article, {
            headers: { "Content-Type": "text/plain" },
        });
    }

    sentiment(article) {
        return api.post("/ai/sentiment", article, {
            headers: { "Content-Type": "text/plain" },
        });
    }

    keywords(article) {
        return api.post("/ai/keywords", article, {
            headers: { "Content-Type": "text/plain" },
        });
    }
}

export default new AiService();