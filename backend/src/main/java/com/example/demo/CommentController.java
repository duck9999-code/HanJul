package com.example.demo;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;

@RestController
@RequestMapping("/api/reviews/{reviewId}/comments")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "https://hanjul-1.onrender.com"
})
public class CommentController {

    private final CommentRepository commentRepository;
    private final ReviewRepository reviewRepository;

    public CommentController(
            CommentRepository commentRepository,
            ReviewRepository reviewRepository
    ) {
        this.commentRepository = commentRepository;
        this.reviewRepository = reviewRepository;
    }

    @GetMapping
    public List<Comment> getComments(@PathVariable Long reviewId) {
        return commentRepository.findByReviewIdOrderByIdAsc(reviewId);
    }

    @PostMapping
    public Comment saveComment(
            @PathVariable Long reviewId,
            @RequestBody Comment comment
    ) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        if (comment.getText() == null
                || comment.getText().isBlank()
                || comment.getText().length() > 1000
                || comment.getAuthor() == null
                || comment.getAuthor().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        if (comment.getParentId() != null) {
            Comment parent = commentRepository
                    .findById(comment.getParentId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "원본 댓글이 없습니다."));

            if (!reviewId.equals(parent.getReviewId())
                    || parent.getParentId() != null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "잘못된 답글 요청입니다.");
            }
        }

        comment.setId(null);
        comment.setReviewId(reviewId);
        return commentRepository.save(comment);
    }
}