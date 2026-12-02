package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EmailVerificationRepository
        extends JpaRepository<EmailVerification, Long> {

    Optional<EmailVerification> findTopByEmailOrderByIdDesc(
            String email
    );

    Optional<EmailVerification> findTopByEmailAndPurposeOrderByIdDesc(
            String email,
            String purpose
    );
}