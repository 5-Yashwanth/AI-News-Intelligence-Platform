package com.yashwanth.backend.controller;

import com.yashwanth.backend.service.RecommendationFeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/feedback")
@RequiredArgsConstructor
public class RecommendationFeedbackController {

    private final RecommendationFeedbackService feedbackService;

    @PostMapping("/{newsId}")
    public String saveFeedback(
            @PathVariable Long newsId,
            @RequestParam String type
    ) {

        feedbackService.saveFeedback(
                newsId,
                type
        );

        return "Feedback saved successfully.";
    }
}