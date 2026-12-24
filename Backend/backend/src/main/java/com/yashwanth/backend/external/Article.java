package com.yashwanth.backend.external;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.Data;

@Data
public class Article {

    private Source source;

    private String author;

    private String title;

    private String description;

    private String url;

    @JsonAlias("image")
    private String urlToImage;

    private String publishedAt;

}