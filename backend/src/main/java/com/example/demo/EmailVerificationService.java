package com.example.demo;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class EmailVerificationService {

    private final EmailVerificationRepository repository;
    private final MailService mailService;
    private final SecureRandom random = new SecureRandom();

    public EmailVerificationService(
            EmailVerificationRepository repository,
            MailService mailService
    ) {
        this.repository = repository;
        this.mailService = mailService;
    }

    public void sendCode(String email) {
        String code = String.format("%06d", random.nextInt(1000000));

        EmailVerification verification = new EmailVerification();
        verification.setEmail(email);
        verification.setCode(code);
        verification.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        verification.setVerified(false);

        repository.save(verification);
        mailService.sendVerificationCode(email, code);
    }

    public boolean verifyCode(String email, String code) {
        return repository.findTopByEmailAndPurposeOrderByIdDesc(email, "SIGNUP")
                .filter(v -> !v.isVerified())
                .filter(v -> v.getExpiresAt().isAfter(LocalDateTime.now()))
                .filter(v -> v.getCode().equals(code))
                .map(v -> {
                    v.setVerified(true);
                    repository.save(v);
                    return true;
                })
                .orElse(false);
    }

    public void sendRecoveryCode(String email) {
        String code = String.format("%06d", random.nextInt(1000000));

        EmailVerification verification = new EmailVerification();
        verification.setEmail(email);
        verification.setPurpose("RECOVERY");
        verification.setCode(code);
        verification.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        verification.setVerified(false);

        repository.save(verification);
        mailService.sendVerificationCode(email, code);
    }

    @org.springframework.transaction.annotation.Transactional
    public boolean verifyRecoveryCode(String email, String code) {
        return repository
                .findTopByEmailAndPurposeOrderByIdDesc(email, "RECOVERY")
                .filter(v -> !v.isVerified())
                .filter(v -> v.getExpiresAt().isAfter(LocalDateTime.now()))
                .filter(v -> v.getCode().equals(code))
                .map(v -> {
                    v.setVerified(true);
                    repository.save(v);
                    return true;
                })
                .orElse(false);
    }
}