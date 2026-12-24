package com.yashwanth.backend.repository;

import com.yashwanth.backend.entity.News;
import com.yashwanth.backend.entity.RecommendationFeedback;
import com.yashwanth.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RecommendationFeedbackRepository
        extends JpaRepository<RecommendationFeedback, Long> {

    Optional<RecommendationFeedback> findByUserAndNews(
            User user,
            News news
    );

    List<RecommendationFeedback> findByUser(
            User user
    );
}