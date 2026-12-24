package com.yashwanth.backend.controller;

import com.yashwanth.backend.dto.NewsResponse;
import com.yashwanth.backend.service.BookmarkService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/bookmarks")
@RequiredArgsConstructor
public class BookmarkController {

    private final BookmarkService bookmarkService;

    // ==========================================
    // Add Bookmark
    // ==========================================

    @PostMapping("/{newsId}")
    public void saveBookmark(@PathVariable Long newsId) {

        bookmarkService.saveBookmark(newsId);
    }


    // ==========================================
    // Remove Bookmark
    // ==========================================

    @DeleteMapping("/{newsId}")
    public void removeBookmark(@PathVariable Long newsId) {

        bookmarkService.removeBookmark(newsId);
    }


    // ==========================================
    // Get Bookmarks
    // ==========================================

    @GetMapping
    public List<NewsResponse> getBookmarks() {

        return bookmarkService.getBookmarks();
    }
}