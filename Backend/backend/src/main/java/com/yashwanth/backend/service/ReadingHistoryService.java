package com.yashwanth.backend.service;

import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.entity.ReadingHistory;
import com.yashwanth.backend.entity.User;
import com.yashwanth.backend.repository.NewsRepository;
import com.yashwanth.backend.repository.ReadingHistoryRepository;
import com.yashwanth.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.Optional;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Service
@RequiredArgsConstructor
public class ReadingHistoryService {

    private final ReadingHistoryRepository readingHistoryRepository;

    private final UserRepository userRepository;

    private final NewsRepository newsRepository;


    // ==========================================
    // Save Reading History
    // ==========================================

    public void saveHistory(Long newsId) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();


        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException("User not found")
                        );


        News news =
                newsRepository.findById(newsId)
                        .orElseThrow(() ->
                                new RuntimeException("News not found")
                        );


        // ==========================================
        // Check if article was already read
        // ==========================================

        Optional<ReadingHistory> existingHistory =
                readingHistoryRepository
                        .findByUserAndNews(user, news);


        if (existingHistory.isPresent()) {

            // Article already exists in history.
            // Update the viewed time.

            ReadingHistory history =
                    existingHistory.get();

            history.setViewedAt(
                    LocalDateTime.now()
            );

            readingHistoryRepository.save(history);

            return;
        }


        // ==========================================
        // Create new history record
        // ==========================================

        ReadingHistory history =
                new ReadingHistory();

        history.setUser(user);

        history.setNews(news);

        history.setViewedAt(
                LocalDateTime.now()
        );

        readingHistoryRepository.save(history);
    }


    // ==========================================
    // Get Reading History
    // ==========================================

    public List<ReadingHistory> getHistory() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();


        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException("User not found")
                        );


        // Most recently viewed articles first

        return readingHistoryRepository
                .findByUserOrderByViewedAtDesc(user);
    }
}