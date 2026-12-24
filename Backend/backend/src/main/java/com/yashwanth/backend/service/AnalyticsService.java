package com.yashwanth.backend.service;

import com.yashwanth.backend.dto.AnalyticsResponse;
import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.entity.ReadingHistory;
import com.yashwanth.backend.entity.User;
import com.yashwanth.backend.repository.BookmarkRepository;
import com.yashwanth.backend.repository.NewsRepository;
import com.yashwanth.backend.repository.ReadingHistoryRepository;
import com.yashwanth.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final NewsRepository newsRepository;

    private final BookmarkRepository bookmarkRepository;

    private final ReadingHistoryRepository readingHistoryRepository;

    private final UserRepository userRepository;

    public AnalyticsResponse getAnalytics(String email) {

        AnalyticsResponse response = new AnalyticsResponse();

        // ==========================================
        // Find Current Logged-in User
        // ==========================================

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException("User not found")
                        );

        // ==========================================
        // Total Articles in System
        // ==========================================

        response.setTotalArticles(
                newsRepository.count()
        );

        // ==========================================
        // Total Bookmarks of Current User
        // ==========================================

        List<?> userBookmarks =
                bookmarkRepository.findByUser(user);

        response.setTotalBookmarks(
                userBookmarks.size()
        );

        // ==========================================
        // Reading History of Current User
        // ==========================================

        List<ReadingHistory> history =
                readingHistoryRepository
                        .findByUserOrderByViewedAtDesc(user);

        response.setArticlesRead(
                history.size()
        );

        // ==========================================
        // Calculate Favorite Category
        // ==========================================

        Map<String, Integer> categoryCounts =
                new HashMap<>();

        for (ReadingHistory item : history) {

            if (item.getNews() == null) {
                continue;
            }

            News news = item.getNews();

            String category = news.getCategory();

            if (category == null ||
                    category.isBlank()) {
                continue;
            }

            category = category.trim();

            categoryCounts.put(
                    category,
                    categoryCounts.getOrDefault(category, 0) + 1
            );
        }

        String favoriteCategory = "No data";

        int highestCount = 0;

        for (Map.Entry<String, Integer> entry :
                categoryCounts.entrySet()) {

            if (entry.getValue() > highestCount) {

                highestCount = entry.getValue();

                favoriteCategory = entry.getKey();
            }
        }

        response.setFavoriteCategory(
                favoriteCategory
        );

        // ==========================================
        // Overall Category Statistics
        // ==========================================

        response.setCategoryStats(
                newsRepository.getCategoryStatistics()
        );

        return response;
    }
}