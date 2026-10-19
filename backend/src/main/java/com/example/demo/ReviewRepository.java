package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    // 이것만 적어두면 인터페이스가 자동으로 온갖 내장 SQL(Select, Insert, Delete)을 실행해 줍니다.
}