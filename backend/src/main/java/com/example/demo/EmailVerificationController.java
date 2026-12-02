package com.example.demo;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(
        origins = {"http://localhost:3000", "https://hanjul-1.onrender.com"},
        allowCredentials = "true"
)
public class EmailVerificationController {

    private final EmailVerificationService service;

    public EmailVerificationController(EmailVerificationService service) {
        this.service = service;
    }

    @PostMapping("/send")
    public ResponseEntity<?> send(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body("이메일을 입력해 주세요.");
        }

        service.sendCode(email.trim());
        return ResponseEntity.ok("인증번호를 발송했어요!");
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verify(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String code = request.get("code");

        if (email == null || code == null) {
            return ResponseEntity.badRequest().body("이메일과 인증번호를 입력해 주세요.");
        }

        boolean success = service.verifyCode(email.trim(), code.trim());

        if (!success) {
            return ResponseEntity.badRequest().body("인증번호가 틀렸거나 만료됐어요.");
        }

        return ResponseEntity.ok("이메일 인증 성공!");
    }

    @PostMapping("/recovery/send")
    public ResponseEntity<?> sendRecovery(
            @RequestBody Map<String, String> request
    ) {
        String email = request.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("이메일을 입력해 주세요.");
        }

        service.sendRecoveryCode(email.trim());

        return ResponseEntity.ok("인증번호를 발송했어요!");
    }
}