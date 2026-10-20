package com.example.demo;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {
    "http://localhost:3000",
    "http://localhost:3001",
    "https://hanjul-1.onrender.com"
})
public class ReviewController {

    private final ReviewRepository reviewRepository;

    public ReviewController(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    // 전체 리뷰 조회 (GET)
    @GetMapping
    public List<Review> getReviews() {
        return reviewRepository.findAll();
    }

    // 리뷰 등록 및 수정 (POST) -
    @PostMapping
    public Review saveOrUpdateReview(@RequestBody Review review) {
        // JPA의 save는 id가 null이면 INSERT, id가 이미 존재하면 UPDATE를 수행합니다!
        return reviewRepository.save(review);
    }

    // 리뷰 삭제 (DELETE)
    @DeleteMapping("/{id}")
    public String deleteReview(@PathVariable Long id) {
        reviewRepository.deleteById(id);
        return "Deleted Successfully";
    }
}