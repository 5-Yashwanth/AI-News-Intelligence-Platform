package com.yashwanth.backend.service;

import com.yashwanth.backend.ai.OllamaService;
import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.external.Article;
import com.yashwanth.backend.repository.NewsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;

@Service
@RequiredArgsConstructor
public class NewsImportService {

    private final NewsApiService newsApiService;

    private final NewsRepository newsRepository;

    private final OllamaService ollamaService;


    public void importNews() {
        var response = newsApiService.fetchNews();
        if (response == null || response.getArticles() == null) {
            return;
        }

        var articles = (java.util.List<Article>) response.getArticles();

        for (Article article : articles) {
            if (article == null || article.getUrl() == null || article.getUrl().isBlank()
                    || article.getTitle() == null || article.getTitle().isBlank()) {
                continue;
            }

            if (newsRepository.existsByUrl(article.getUrl())) {
                continue;
            }

            News news = new News();
            news.setTitle(article.getTitle());
            news.setDescription(article.getDescription());
            news.setSource(
                article.getSource() != null && article.getSource().getName() != null
                    ? article.getSource().getName()
                    : "Unknown"
            );
            news.setUrl(article.getUrl());
            news.setImageUrl(article.getUrlToImage());
            try {
                news.setPublishedDate(
                    article.getPublishedAt() != null
                        ? OffsetDateTime.parse(article.getPublishedAt()).toLocalDateTime()
                        : java.time.LocalDateTime.now()
                );
            } catch (Exception e) {
                news.setPublishedDate(java.time.LocalDateTime.now());
            }

            String text = article.getTitle() + "\n\n" +
                    (article.getDescription() != null ? article.getDescription() : "");

            try {
                String aiResponse = ollamaService.analyzeArticle(text);
                String summary = extractSection(aiResponse, "SUMMARY:", "SENTIMENT:");
                String sentiment = extractSection(aiResponse, "SENTIMENT:", "KEYWORDS:");
                String keywords = extractSection(aiResponse, "KEYWORDS:", "CATEGORY:");
                String category = extractSection(aiResponse, "CATEGORY:", null);

                news.setSummary(summary.isBlank() ? fallbackSummary(article) : summary);
                news.setSentiment(sentiment.isBlank() ? "Neutral" : sentiment.trim());
                news.setKeywords(keywords.trim());
                news.setCategory(normalizeCategory(category));
            } catch (Exception e) {
                System.out.println("AI Analysis failed: " + e.getMessage());
                news.setSummary(fallbackSummary(article));
                news.setSentiment("Neutral");
                news.setKeywords("");
                news.setCategory("Software");
            }

            newsRepository.save(news);
        }
    }

    private String fallbackSummary(Article article) {
        return article.getDescription() != null && !article.getDescription().isBlank()
                ? article.getDescription()
                : article.getTitle();
    }


    // ==========================================
    // Extract Section From AI Response
    // ==========================================

    private String extractSection(
        String response,
        String startMarker,
        String endMarker
    ) {

        if (response == null) {
            return "";
        }


        int start =
            response.indexOf(startMarker);


        if (start == -1) {
            return "";
        }


        start += startMarker.length();


        int end;


        if (endMarker != null) {

            end =
                response.indexOf(
                    endMarker,
                    start
                );

        } else {

            end = response.length();
        }


        if (end == -1) {
            end = response.length();
        }


        return response
            .substring(start, end)
            .trim();
    }


    // ==========================================
    // Normalize AI Category
    // ==========================================

    private String normalizeCategory(String category) {

        if (category == null) {
            return "Software";
        }


        String value =
            category
                .trim()
                .replace(".", "")
                .replace("\"", "");


        // ==========================================
        // AI & ML
        // ==========================================

        if (value.equalsIgnoreCase("AI & ML")
                || value.equalsIgnoreCase("AI and ML")
                || value.equalsIgnoreCase("Artificial Intelligence")) {

            return "AI & ML";
        }


        // ==========================================
        // Software
        // ==========================================

        if (value.equalsIgnoreCase("Software")
                || value.equalsIgnoreCase("Software Technology")) {

            return "Software";
        }


        // ==========================================
        // India News
        // ==========================================

        if (value.equalsIgnoreCase("India News")
                || value.equalsIgnoreCase("Indian News")) {

            return "India News";
        }


        // ==========================================
        // Big Tech & Startups
        // ==========================================

        if (value.equalsIgnoreCase("Big Tech & Startups")
                || value.equalsIgnoreCase("Big Tech and Startups")) {

            return "Big Tech & Startups";
        }


        // ==========================================
        // World & Business
        // ==========================================

        if (value.equalsIgnoreCase("World & Business")
                || value.equalsIgnoreCase("World and Business")) {

            return "World & Business";
        }


        // ==========================================
        // Sports & Movies
        // ==========================================

        if (value.equalsIgnoreCase("Sports & Movies")
                || value.equalsIgnoreCase("Sports and Movies")) {

            return "Sports & Movies";
        }


        // ==========================================
        // Unknown Category
        // ==========================================

        System.out.println(
            "Unknown AI category: " + category
        );


        return "Software";
    }
}