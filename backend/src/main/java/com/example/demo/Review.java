package com.example.demo;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "reviews")
@Getter @Setter
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String review;
    private int rating;
    private String author;

    // 🌟 [추가] 플랫폼 태그, 좋아요, 싫어요 필드
    private String platform;   // Netflix, Watcha, CGV, Theater 등
    private int likesCount = 0;
    private int dislikesCount = 0;
}