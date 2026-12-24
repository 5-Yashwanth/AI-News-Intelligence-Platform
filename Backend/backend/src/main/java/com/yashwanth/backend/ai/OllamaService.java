package com.yashwanth.backend.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OllamaService {

    private final RestTemplate restTemplate;

    @Value("${ai.provider:gemini}")
    private String aiProvider;

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-2.0-flash}")
    private String geminiModel;

    @Value("${ollama.url:http://localhost:11434/api/generate}")
    private String ollamaUrl;

    @Value("${ollama.model:llama3.2:3b}")
    private String ollamaModel;

    private String generate(String prompt) {
        if ("ollama".equalsIgnoreCase(aiProvider)) {
            return callOllama(prompt);
        }
        if ("gemini".equalsIgnoreCase(aiProvider)) {
            return callGemini(prompt);
        }
        throw new IllegalStateException("AI provider is disabled (ai.provider=" + aiProvider + ")");
    }

    @SuppressWarnings("unchecked")
    private String callGemini(String prompt) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured");
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel + ":generateContent?key=" + geminiApiKey;

        Map<String, Object> request = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> response = restTemplate.postForObject(
                url,
                new HttpEntity<>(request, headers),
                Map.class
        );

        if (response == null) {
            throw new RuntimeException("Empty response from Gemini API");
        }

        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new RuntimeException("No candidates returned from Gemini API");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        if (content == null) {
            throw new RuntimeException("No content returned from Gemini API");
        }

        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        if (parts == null || parts.isEmpty() || parts.get(0).get("text") == null) {
            throw new RuntimeException("No text returned from Gemini API");
        }

        return parts.get(0).get("text").toString();
    }

    @SuppressWarnings("rawtypes")
    private String callOllama(String prompt) {
        Map<String, Object> request = Map.of(
                "model", ollamaModel,
                "prompt", prompt,
                "stream", false
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map response = restTemplate.postForObject(
                ollamaUrl,
                new HttpEntity<>(request, headers),
                Map.class
        );

        if (response == null || response.get("response") == null) {
            throw new RuntimeException("Empty response from Ollama");
        }

        return response.get("response").toString();
    }

    public String analyzeArticle(String text) {
        String prompt = """
                Analyze the following news article.

                Return the result in EXACTLY this format:

                SUMMARY:
                Write a short summary in 3 simple sentences.

                SENTIMENT:
                Return ONLY one of:
                Positive
                Neutral
                Negative

                KEYWORDS:
                Return exactly 5 important keywords separated by commas.
                Do not use numbering.
                Do not add explanations.

                CATEGORY:
                Return ONLY one of:
                AI & ML
                Software
                India News
                Big Tech & Startups
                World & Business
                Sports & Movies

                News Article:
                """ + text;

        return generate(prompt);
    }

    public String summarize(String article) {
        return generate("Summarize this news article in 3 simple sentences:\n\n" + article);
    }

    public String analyzeSentiment(String text) {
        String prompt = """
                Analyze the sentiment of this news.

                Return ONLY one word:
                Positive
                Neutral
                Negative

                News:
                """ + text;
        return generate(prompt);
    }

    public String extractKeywords(String text) {
        String prompt = """
                Extract exactly 5 important keywords from this news article.

                IMPORTANT:
                - Return ONLY the 5 keywords.
                - Separate each keyword using a comma.
                - Do NOT use spaces between words inside a keyword.
                - Do NOT add numbering.
                - Do NOT add explanations.

                Example:
                AI,Technology,Microsoft,Xbox,Gaming

                News:
                """ + text;
        return generate(prompt);
    }
}