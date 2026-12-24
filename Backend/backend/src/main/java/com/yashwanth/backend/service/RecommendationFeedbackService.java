package com.yashwanth.backend.service;

import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.entity.RecommendationFeedback;
import com.yashwanth.backend.entity.User;
import com.yashwanth.backend.repository.NewsRepository;
import com.yashwanth.backend.repository.RecommendationFeedbackRepository;
import com.yashwanth.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class RecommendationFeedbackService {

    private final RecommendationFeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final NewsRepository newsRepository;

    public void saveFeedback(
            Long newsId,
            String feedbackType
    ) {

        // Get logged-in user
        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "User not found"
                                )
                        );

        // Get article
        News news =
                newsRepository
                        .findById(newsId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "News article not found"
                                )
                        );

        // Check existing feedback
        RecommendationFeedback feedback =
                feedbackRepository
                        .findByUserAndNews(user, news)
                        .orElseGet(
                                RecommendationFeedback::new
                        );

        // Set user and article
        feedback.setUser(user);
        feedback.setNews(news);

        // Set feedback
        feedback.setFeedbackType(
                feedbackType.toUpperCase()
        );

        // Set time
        feedback.setCreatedAt(
                LocalDateTime.now()
        );

        // Save
        feedbackRepository.save(feedback);
    }
}