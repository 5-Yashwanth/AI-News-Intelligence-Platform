package com.yashwanth.backend.repository;

import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.entity.ReadingHistory;
import com.yashwanth.backend.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReadingHistoryRepository
        extends JpaRepository<ReadingHistory, Long> {

    List<ReadingHistory> findByUser(User user);

    // Get user's reading history - newest first
    List<ReadingHistory> findByUserOrderByViewedAtDesc(User user);

    // Find whether this user has already read this article
    Optional<ReadingHistory> findByUserAndNews(
            User user,
            News news
    );
}