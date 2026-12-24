package com.yashwanth.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "recommendation_feedback",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"user_id", "news_id"}
                )
        }
)
@Data
public class RecommendationFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "news_id", nullable = false)
    private News news;

    @Column(nullable = false)
    private String feedbackType;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}