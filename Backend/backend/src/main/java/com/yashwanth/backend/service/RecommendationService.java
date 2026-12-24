package com.yashwanth.backend.service;

import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.dto.NewsResponse;
import com.yashwanth.backend.entity.ReadingHistory;
import com.yashwanth.backend.entity.RecommendationFeedback;
import com.yashwanth.backend.entity.User;
import com.yashwanth.backend.entity.UserPreference;

import com.yashwanth.backend.repository.NewsRepository;
import com.yashwanth.backend.repository.ReadingHistoryRepository;
import com.yashwanth.backend.repository.RecommendationFeedbackRepository;
import com.yashwanth.backend.repository.UserPreferenceRepository;
import com.yashwanth.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final NewsRepository newsRepository;
    private final UserRepository userRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final ReadingHistoryRepository readingHistoryRepository;
    private final RecommendationFeedbackRepository feedbackRepository;


    // ============================================================
    // GET RECOMMENDED NEWS
    // ============================================================

    public List<NewsResponse> getRecommendedNews(String email) {

        // ========================================================
        // 1. Find User
        // ========================================================

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(
                                () -> new RuntimeException("User not found")
                        );


        // ========================================================
        // 2. Get User Preferences
        // ========================================================

        UserPreference preference =
                userPreferenceRepository
                        .findByUser(user)
                        .orElseGet(
                                () -> createDefaultPreferences(user)
                        );


        // ========================================================
        // 3. Get Reading History
        // ========================================================

        List<ReadingHistory> readingHistory =
                readingHistoryRepository
                        .findByUserOrderByViewedAtDesc(user);


        // ========================================================
        // 4. Get Feedback
        // ========================================================

        List<RecommendationFeedback> feedbackList =
                feedbackRepository.findByUser(user);


        // ========================================================
        // 5. Detect Cold Start
        // ========================================================

        boolean isColdStart =
                readingHistory.isEmpty()
                        && feedbackList.isEmpty();


        // ========================================================
        // 6. Cold Start Mode
        // ========================================================

        if (isColdStart) {

            System.out.println(
                    "Cold-start user detected. "
                            + "Using freshness-based recommendations."
            );


            return getColdStartRecommendations(
                    preference
            );
        }


        // ========================================================
        // 7. Preprocess Feedback
        // ========================================================

        ProcessedFeedbackData feedbackData =
                preprocessFeedback(feedbackList);


        // ========================================================
        // 8. Prepare Reading Data
        // ========================================================

        Set<String> previouslyReadCategories =
                new HashSet<>();

        Set<String> recentlyReadCategories =
                new HashSet<>();

        Set<Long> readArticleIds =
                new HashSet<>();


        // ========================================================
        // 9. Category Interest Scores
        // ========================================================

        Map<String, Integer> categoryInterestScores =
                new HashMap<>();


        // ========================================================
        // 10. User Keyword Profile
        // ========================================================

        Map<String, Integer> userKeywordProfile =
                new HashMap<>();


        // ========================================================
        // 11. Process Reading History
        // ========================================================

        for (int i = 0; i < readingHistory.size(); i++) {

            ReadingHistory history =
                    readingHistory.get(i);

            News news =
                    history.getNews();


            if (news == null) {
                continue;
            }


            // ====================================================
            // Store Read Article ID
            // ====================================================

            if (news.getId() != null) {

                readArticleIds.add(
                        news.getId()
                );
            }


            // ====================================================
            // Process Category
            // ====================================================

            if (news.getCategory() != null) {

                String category =
                        news.getCategory()
                                .trim()
                                .toLowerCase();


                if (!category.isEmpty()) {

                    previouslyReadCategories.add(
                            category
                    );


                    // ====================================================
                    // Time-Based Category Interest
                    // ====================================================

                    int interestWeight =
                            calculateTimeBasedInterest(
                                    history.getViewedAt()
                            );


                    if (interestWeight > 0) {

                        categoryInterestScores.merge(
                                category,
                                interestWeight,
                                Integer::sum
                        );
                    }


                    // ====================================================
                    // Recently Read Categories
                    // ====================================================

                    if (i < 5) {

                        recentlyReadCategories.add(
                                category
                        );
                    }
                }
            }


            // ====================================================
            // 219D - Build User Keyword Profile
            // ====================================================

            Set<String> readKeywords =
                    extractKeywords(
                            news.getKeywords()
                    );


            int keywordWeight =
                    calculateTimeBasedInterest(
                            history.getViewedAt()
                    );


            if (keywordWeight > 0) {

                for (String keyword :
                        readKeywords) {

                    userKeywordProfile.merge(
                            keyword,
                            keywordWeight,
                            Integer::sum
                    );
                }
            }
        }


        // ========================================================
        // 12. Get All News
        // ========================================================

        List<News> allNews =
                newsRepository
                        .findAllByOrderByPublishedDateDesc();


        // ========================================================
        // 13. Filter News Using Preferences
        // ========================================================

        List<News> filteredNews =
                allNews.stream()
                        .filter(
                                news ->
                                        isCategoryEnabled(
                                                news.getCategory(),
                                                preference
                                        )
                        )
                        .toList();


        // ========================================================
        // 14. Calculate Recommendation Scores
        // ========================================================

        List<ScoredNews> scoredNews =
                new ArrayList<>();


        for (News news : filteredNews) {

            int score =
                    calculateScore(
                            news,
                            previouslyReadCategories,
                            recentlyReadCategories,
                            readArticleIds,
                            categoryInterestScores,
                            userKeywordProfile,
                            feedbackData
                    );


            scoredNews.add(
                    new ScoredNews(
                            news,
                            score,
                            generateRecommendationReason(
                                    news,
                                    previouslyReadCategories,
                                    recentlyReadCategories,
                                    userKeywordProfile,
                                    feedbackData
                            )
                    )
            );
        }


        // ========================================================
        // 15. Sort by Recommendation Score
        // ========================================================

        scoredNews.sort(
                (item1, item2) -> {

                    if (item1.score != item2.score) {

                        return Integer.compare(
                                item2.score,
                                item1.score
                        );
                    }


                    News news1 =
                            item1.news;

                    News news2 =
                            item2.news;


                    if (news1.getPublishedDate() == null
                            && news2.getPublishedDate() == null) {

                        return 0;
                    }


                    if (news1.getPublishedDate() == null) {

                        return 1;
                    }


                    if (news2.getPublishedDate() == null) {

                        return -1;
                    }


                    return news2.getPublishedDate()
                            .compareTo(
                                    news1.getPublishedDate()
                            );
                }
        );


        // ========================================================
        // 16. 219E - Apply Recommendation Diversity
        // ========================================================

        return applyDiversity(scoredNews);
    }


    // ============================================================
    // 219F - COLD START RECOMMENDATIONS
    // ============================================================

    private List<NewsResponse> getColdStartRecommendations(
            UserPreference preference
    ) {

        // ========================================================
        // Get all available news
        // ========================================================

        List<News> allNews =
                newsRepository
                        .findAllByOrderByPublishedDateDesc();


        // ========================================================
        // Filter according to user preferences
        // ========================================================

        List<News> filteredNews =
                allNews.stream()
                        .filter(
                                news ->
                                        isCategoryEnabled(
                                                news.getCategory(),
                                                preference
                                        )
                        )
                        .toList();


        // ========================================================
        // Score articles based on freshness
        // ========================================================

        List<ScoredNews> scoredNews =
                new ArrayList<>();


        for (News news : filteredNews) {

            int freshnessScore =
                    calculateFreshnessScore(
                            news.getPublishedDate()
                    );


            // Base score for cold-start recommendations

            int score =
                    5 + freshnessScore;


            scoredNews.add(
                    new ScoredNews(
                            news,
                            score,
                            "Recommended because it is a fresh article matching your preferences."
                    )
            );
        }


        // ========================================================
        // Sort fresh articles first
        // ========================================================

        scoredNews.sort(
                (item1, item2) -> {

                    if (item1.score != item2.score) {

                        return Integer.compare(
                                item2.score,
                                item1.score
                        );
                    }


                    News news1 =
                            item1.news;

                    News news2 =
                            item2.news;


                    if (news1.getPublishedDate() == null
                            && news2.getPublishedDate() == null) {

                        return 0;
                    }


                    if (news1.getPublishedDate() == null) {

                        return 1;
                    }


                    if (news2.getPublishedDate() == null) {

                        return -1;
                    }


                    return news2.getPublishedDate()
                            .compareTo(
                                    news1.getPublishedDate()
                            );
                }
        );


        // ========================================================
        // Apply diversity
        // ========================================================

        return applyDiversity(scoredNews);
    }


    // ============================================================
    // 219F - FRESHNESS SCORE
    // ============================================================

    private int calculateFreshnessScore(
            LocalDateTime publishedDate
    ) {

        if (publishedDate == null) {

            return 0;
        }


        long hoursAgo =
                ChronoUnit.HOURS.between(
                        publishedDate,
                        LocalDateTime.now()
                );


        // ========================================================
        // Published within last 6 hours
        // ========================================================

        if (hoursAgo <= 6) {

            return 10;
        }


        // ========================================================
        // Published within last 12 hours
        // ========================================================

        if (hoursAgo <= 12) {

            return 8;
        }


        // ========================================================
        // Published within last 24 hours
        // ========================================================

        if (hoursAgo <= 24) {

            return 6;
        }


        // ========================================================
        // Published within last 2 days
        // ========================================================

        if (hoursAgo <= 48) {

            return 4;
        }


        // ========================================================
        // Published within last 7 days
        // ========================================================

        if (hoursAgo <= 168) {

            return 2;
        }


        // ========================================================
        // Older articles
        // ========================================================

        return 0;
    }


    // ============================================================
    // 219E - RECOMMENDATION DIVERSITY
    // ============================================================

    private List<NewsResponse> applyDiversity(
            List<ScoredNews> scoredNews
    ) {

        List<NewsResponse> diversifiedNews =
                new ArrayList<>();


        final int MAX_CONSECUTIVE_SAME_CATEGORY = 3;


        List<ScoredNews> remaining =
                new ArrayList<>(scoredNews);


        String lastCategory = null;

        int consecutiveCount = 0;


        while (!remaining.isEmpty()) {

            ScoredNews selected =
                    null;


            // ====================================================
            // Find highest-scoring article that does not violate
            // diversity rule
            // ====================================================

            for (ScoredNews candidate : remaining) {

                String category =
                        normalizeCategory(
                                candidate.news.getCategory()
                        );


                boolean sameCategory =
                        category.equals(lastCategory);


                if (sameCategory
                        && consecutiveCount
                        >= MAX_CONSECUTIVE_SAME_CATEGORY) {

                    continue;
                }


                selected = candidate;

                break;
            }


            // ====================================================
            // Fallback
            // ====================================================

            if (selected == null) {

                selected =
                        remaining.get(0);
            }


            // ====================================================
            // Add article
            // ====================================================

            diversifiedNews.add(
                    convertToNewsResponse(
                            selected.news,
                            selected.recommendationReason
                    )
            );


            // ====================================================
            // Update category tracking
            // ====================================================

            String selectedCategory =
                    normalizeCategory(
                            selected.news.getCategory()
                    );


            if (selectedCategory.equals(lastCategory)) {

                consecutiveCount++;

            } else {

                lastCategory =
                        selectedCategory;

                consecutiveCount = 1;
            }


            // ====================================================
            // Remove article
            // ====================================================

            remaining.remove(selected);
        }


        return diversifiedNews;
    }


    // ============================================================
    // Normalize Category
    // ============================================================

    private String normalizeCategory(
            String category
    ) {

        if (category == null) {

            return "";
        }


        return category
                .trim()
                .toLowerCase();
    }


    // ============================================================
    // 219B - TIME BASED INTEREST
    // ============================================================

    private int calculateTimeBasedInterest(
            LocalDateTime viewedAt
    ) {

        if (viewedAt == null) {

            return 0;
        }


        long daysAgo =
                ChronoUnit.DAYS.between(
                        viewedAt,
                        LocalDateTime.now()
                );


        if (daysAgo <= 0) {

            return 5;
        }


        if (daysAgo <= 3) {

            return 3;
        }


        if (daysAgo <= 7) {

            return 2;
        }


        if (daysAgo <= 30) {

            return 1;
        }


        return 0;
    }


    // ============================================================
    // SCORED NEWS
    // ============================================================

    private String generateRecommendationReason(
            News news,
            Set<String> previouslyReadCategories,
            Set<String> recentlyReadCategories,
            Map<String, Integer> userKeywordProfile,
            ProcessedFeedbackData feedbackData
    ) {
        String category = normalizeCategory(news.getCategory());

        if (recentlyReadCategories.contains(category)) {
            return "Recommended because you recently read "
                    + formatCategory(news.getCategory())
                    + " articles.";
        }

        if (previouslyReadCategories.contains(category)) {
            return "Recommended based on your interest in "
                    + formatCategory(news.getCategory())
                    + ".";
        }

        Set<String> articleKeywords = extractKeywords(news.getKeywords());

        for (String keyword : articleKeywords) {
            if (userKeywordProfile.containsKey(keyword)) {
                return "Recommended because it matches topics "
                        + "you have previously read.";
            }
        }

        if (!category.isEmpty()
                && feedbackData.categoryScores.getOrDefault(category, 0) > 0) {
            return "Recommended because you showed interest "
                    + "in this category.";
        }

        for (String keyword : articleKeywords) {
            if (feedbackData.keywordScores.getOrDefault(keyword, 0) > 0) {
                return "Recommended because it matches topics "
                        + "you liked before.";
            }
        }

        return "Recommended based on your personalized "
                + "news preferences.";
    }

    private String formatCategory(String category) {
        if (category == null || category.isBlank()) {
            return "news";
        }
        return category.trim();
    }

    private NewsResponse convertToNewsResponse(
            News news,
            String recommendationReason
    ) {
        NewsResponse response = new NewsResponse();
        response.setId(news.getId());
        response.setTitle(news.getTitle());
        response.setDescription(news.getDescription());
        response.setSource(news.getSource());
        response.setCategory(news.getCategory());
        response.setUrl(news.getUrl());
        response.setImageUrl(news.getImageUrl());
        response.setSentiment(news.getSentiment());
        response.setSummary(news.getSummary());
        response.setPublishedDate(news.getPublishedDate());
        response.setKeywords(news.getKeywords());
        response.setRecommendationReason(recommendationReason);
        return response;
    }

    private static class ScoredNews {

        private final News news;

        private final int score;
        private final String recommendationReason;


        private ScoredNews(
                News news,
                int score,
                String recommendationReason
        ) {

            this.news = news;

            this.score = score;
            this.recommendationReason = recommendationReason;
        }
    }


    // ============================================================
    // PROCESSED FEEDBACK DATA
    // ============================================================

    private static class ProcessedFeedbackData {

        private final Map<String, Integer> categoryScores;

        private final Map<String, Integer> keywordScores;


        private ProcessedFeedbackData(
                Map<String, Integer> categoryScores,
                Map<String, Integer> keywordScores
        ) {

            this.categoryScores =
                    categoryScores;

            this.keywordScores =
                    keywordScores;
        }
    }


    // ============================================================
    // 219C - PREPROCESS FEEDBACK
    // ============================================================

    private ProcessedFeedbackData preprocessFeedback(
            List<RecommendationFeedback> feedbackList
    ) {

        Map<String, Integer> categoryScores =
                new HashMap<>();


        Map<String, Integer> keywordScores =
                new HashMap<>();


        for (RecommendationFeedback feedback :
                feedbackList) {

            if (feedback.getNews() == null) {

                continue;
            }


            News feedbackNews =
                    feedback.getNews();


            int feedbackWeight =
                    calculateFeedbackWeight(
                            feedback
                    );


            if (feedbackWeight == 0) {

                continue;
            }


            // ====================================================
            // Category score
            // ====================================================

            if (feedbackNews.getCategory() != null) {

                String category =
                        feedbackNews.getCategory()
                                .trim()
                                .toLowerCase();


                if (!category.isEmpty()) {

                    categoryScores.merge(
                            category,
                            feedbackWeight,
                            Integer::sum
                    );
                }
            }


            // ====================================================
            // Keyword score
            // ====================================================

            Set<String> keywords =
                    extractKeywords(
                            feedbackNews.getKeywords()
                    );


            for (String keyword : keywords) {

                keywordScores.merge(
                        keyword,
                        feedbackWeight,
                        Integer::sum
                );
            }
        }


        return new ProcessedFeedbackData(
                categoryScores,
                keywordScores
        );
    }


    // ============================================================
    // 219C - FEEDBACK WEIGHT
    // ============================================================

    private int calculateFeedbackWeight(
            RecommendationFeedback feedback
    ) {

        if (feedback == null) {

            return 0;
        }


        String feedbackType =
                feedback.getFeedbackType();


        if (feedbackType == null) {

            return 0;
        }


        int baseWeight;


        if ("LIKE".equalsIgnoreCase(
                feedbackType
        )) {

            baseWeight = 3;

        } else if (
                "NOT_INTERESTED".equalsIgnoreCase(
                        feedbackType
                )
        ) {

            baseWeight = -5;

        } else {

            return 0;
        }


        LocalDateTime createdAt =
                feedback.getCreatedAt();


        if (createdAt == null) {

            return baseWeight;
        }


        long daysAgo =
                ChronoUnit.DAYS.between(
                        createdAt,
                        LocalDateTime.now()
                );


        if (daysAgo <= 1) {

            return baseWeight;
        }


        if (daysAgo <= 7) {

            return calculateReducedWeight(
                    baseWeight,
                    0.80
            );
        }


        if (daysAgo <= 30) {

            return calculateReducedWeight(
                    baseWeight,
                    0.60
            );
        }


        if (daysAgo <= 90) {

            return calculateReducedWeight(
                    baseWeight,
                    0.40
            );
        }


        return calculateReducedWeight(
                baseWeight,
                0.20
        );
    }


    // ============================================================
    // REDUCE FEEDBACK WEIGHT
    // ============================================================

    private int calculateReducedWeight(
            int weight,
            double multiplier
    ) {

        int reducedWeight =
                (int) Math.round(
                        weight * multiplier
                );


        if (reducedWeight == 0) {

            return weight > 0
                    ? 1
                    : -1;
        }


        return reducedWeight;
    }


    // ============================================================
    // 219D - CONTENT SIMILARITY
    // ============================================================

    private int calculateContentSimilarity(
            News news,
            Map<String, Integer> userKeywordProfile
    ) {

        if (news == null
                || userKeywordProfile.isEmpty()) {

            return 0;
        }


        Set<String> articleKeywords =
                extractKeywords(
                        news.getKeywords()
                );


        if (articleKeywords.isEmpty()) {

            return 0;
        }


        int similarityScore = 0;


        for (String keyword :
                articleKeywords) {

            int keywordInterest =
                    userKeywordProfile.getOrDefault(
                            keyword,
                            0
                    );


            if (keywordInterest > 0) {

                int keywordScore =
                        Math.min(
                                keywordInterest,
                                2
                        );


                similarityScore +=
                        keywordScore;
            }
        }


        // Maximum similarity contribution = +8

        return Math.min(
                similarityScore,
                8
        );
    }


    // ============================================================
    // EXTRACT KEYWORDS
    // ============================================================

    private Set<String> extractKeywords(
            String keywords
    ) {

        Set<String> result =
                new HashSet<>();


        if (keywords == null
                || keywords.isBlank()) {

            return result;
        }


        for (String keyword :
                keywords.split(",")) {

            String cleanedKeyword =
                    keyword
                            .trim()
                            .toLowerCase();


            if (!cleanedKeyword.isEmpty()) {

                result.add(
                        cleanedKeyword
                );
            }
        }


        return result;
    }


    // ============================================================
    // CALCULATE RECOMMENDATION SCORE
    // ============================================================

    private int calculateScore(
            News news,
            Set<String> previouslyReadCategories,
            Set<String> recentlyReadCategories,
            Set<Long> readArticleIds,
            Map<String, Integer> categoryInterestScores,
            Map<String, Integer> userKeywordProfile,
            ProcessedFeedbackData feedbackData
    ) {

        int score = 0;


        // ========================================================
        // Base score
        // ========================================================

        score += 5;


        // ========================================================
        // Category
        // ========================================================

        String category =
                news.getCategory() != null
                        ? news.getCategory()
                                .trim()
                                .toLowerCase()
                        : "";


        // ========================================================
        // Previously read category
        // ========================================================

        if (previouslyReadCategories.contains(category)) {

            score += 3;
        }


        // ========================================================
        // Recently read category
        // ========================================================

        if (recentlyReadCategories.contains(category)) {

            score += 2;
        }


        // ========================================================
        // Already read article
        // ========================================================

        if (news.getId() != null
                && readArticleIds.contains(news.getId())) {

            score -= 5;
        }


        // ========================================================
        // Time-based category interest
        // ========================================================

        int categoryInterest =
                categoryInterestScores.getOrDefault(
                        category,
                        0
                );


        score +=
                Math.min(
                        categoryInterest,
                        5
                );


        // ========================================================
        // 219D - Content similarity
        // ========================================================

        int contentSimilarity =
                calculateContentSimilarity(
                        news,
                        userKeywordProfile
                );


        score += contentSimilarity;


        // ========================================================
        // Feedback category score
        // ========================================================

        if (!category.isEmpty()) {

            score +=
                    feedbackData.categoryScores
                            .getOrDefault(
                                    category,
                                    0
                            );
        }


        // ========================================================
        // Feedback keyword score
        // ========================================================

        Set<String> articleKeywords =
                extractKeywords(
                        news.getKeywords()
                );


        for (String keyword :
                articleKeywords) {

            score +=
                    feedbackData.keywordScores
                            .getOrDefault(
                                    keyword,
                                    0
                            );
        }


        return score;
    }


    // ============================================================
    // CATEGORY PREFERENCE
    // ============================================================

    private boolean isCategoryEnabled(
            String category,
            UserPreference preference
    ) {

        if (category == null) {

            return false;
        }


        String value =
                category
                        .trim()
                        .toLowerCase();


        // ========================================================
        // AI & ML
        // ========================================================

        if (value.equals("ai & ml")) {

            return preference.isAiMl();
        }


        // ========================================================
        // Software
        // ========================================================

        if (value.equals("software")) {

            return preference.isSoftware();
        }


        // ========================================================
        // India News
        // ========================================================

        if (value.equals("india news")) {

            return preference.isIndiaNews();
        }


        // ========================================================
        // Big Tech & Startups
        // ========================================================

        if (value.equals("big tech & startups")) {

            return preference.isBigTech();
        }


        // ========================================================
        // World & Business
        // ========================================================

        if (value.equals("world & business")) {

            return preference.isWorldBusiness();
        }


        // ========================================================
        // Sports & Movies
        // ========================================================

        if (value.equals("sports & movies")) {

            return preference.isSportsMovies();
        }


        // ========================================================
        // Other Categories
        // ========================================================

        if (
                value.equals("technology") ||
                value.equals("business") ||
                value.equals("sports") ||
                value.equals("health") ||
                value.equals("science") ||
                value.equals("entertainment")
        ) {

            return true;
        }


        return true;
    }


    // ============================================================
    // CREATE DEFAULT PREFERENCES
    // ============================================================

    private UserPreference createDefaultPreferences(
            User user
    ) {

        UserPreference preference =
                new UserPreference();


        preference.setUser(user);

        preference.setAiMl(true);

        preference.setSoftware(true);

        preference.setIndiaNews(true);

        preference.setBigTech(true);

        preference.setWorldBusiness(true);

        preference.setSportsMovies(true);


        return userPreferenceRepository.save(
                preference
        );
    }
}