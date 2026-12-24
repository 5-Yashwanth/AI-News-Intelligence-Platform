package com.yashwanth.backend.controller;

import com.yashwanth.backend.dto.AnalyticsResponse;
import com.yashwanth.backend.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping
    public AnalyticsResponse getAnalytics(
            Authentication authentication) {

        String email = authentication.getName();

        return analyticsService.getAnalytics(email);
    }
}