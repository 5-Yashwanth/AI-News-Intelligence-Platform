package com.yashwanth.backend.service;

import com.yashwanth.backend.external.NewsApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
//import org.springframework.stereotype.Service;
//import org.springframework.beans.factory.annotation.Value;

@Service
public class NewsApiService {

    @Value("${news.api.key}")
    private String apiKey;

    @Value("${news.api.url}")
    private String apiUrl;

    private final RestClient restClient = RestClient.create();

    public NewsApiResponse fetchNews() {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("NEWS_API_KEY is not configured");
        }

        String uri = apiUrl.contains("gnews.io")
                ? apiUrl + "?category=technology&lang=en&country=us&max=10&apikey=" + apiKey
                : apiUrl + "?country=us&category=technology&pageSize=10&apiKey=" + apiKey;

        return restClient
            .get()
            .uri(uri)
            .retrieve()
            .body(NewsApiResponse.class);
    }
}