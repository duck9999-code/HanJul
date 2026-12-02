package com.example.demo;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "https://hanjul-1.onrender.com"
})
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final CommentRepository commentRepository;

    public ReviewController(
            ReviewRepository reviewRepository,
            CommentRepository commentRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.commentRepository = commentRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getReviews() {
        return reviewRepository.findAll().stream().map(review -> {
            Map<String, Object> data = new LinkedHashMap<>();

            data.put("id", review.getId());
            data.put("title", review.getTitle());
            data.put("review", review.getReview());
            data.put("rating", review.getRating());
            data.put("author", review.getAuthor());
            data.put("platform", review.getPlatform());
            data.put("likesCount", review.getLikesCount());
            data.put("dislikesCount", review.getDislikesCount());
            data.put("comments",
                    commentRepository.findByReviewIdOrderByIdAsc(review.getId()));

            return data;
        }).toList();
    }

    @PostMapping
    public Review saveOrUpdateReview(@RequestBody Review review) {
        return reviewRepository.save(review);
    }

    @DeleteMapping("/{id}")
    public String deleteReview(@PathVariable Long id) {
        reviewRepository.deleteById(id);
        return "Deleted Successfully";
    }
}