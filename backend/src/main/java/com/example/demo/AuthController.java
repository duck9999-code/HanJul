package com.example.demo;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import jakarta.servlet.http.HttpSession;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
        origins = {
                "http://localhost:3000",
                "https://hanjul-1.onrender.com"
        },
        allowCredentials = "true"
)
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailVerificationRepository emailVerificationRepository;
    private final EmailVerificationService service;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailVerificationRepository emailVerificationRepository,
            EmailVerificationService service
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailVerificationRepository = emailVerificationRepository;
        this.service = service;
    }

    // 회원가입 요청
    public record SignupRequest(
            String username,
            String password,
            String nickname,
            String email
    ) {}

    // 회원 정보 응답
    public record SignupResponse(
            Long id,
            String username,
            String nickname
    ) {}

    // 회원가입
    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public SignupResponse signup(@RequestBody SignupRequest request) {

        if (request.username() == null || request.username().isBlank()
                || request.password() == null || request.password().isBlank()
                || request.nickname() == null || request.nickname().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "모든 항목을 입력해 주세요."
            );
        }

        if (request.email() == null || request.email().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이메일을 입력해 주세요."
            );
        }

        String email = request.email().trim();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 가입된 이메일입니다."
            );
        }

        boolean emailVerified = emailVerificationRepository
                .findTopByEmailAndPurposeOrderByIdDesc(email, "SIGNUP")
                .map(v -> v.isVerified()
                        && v.getExpiresAt().isAfter(LocalDateTime.now()))
                .orElse(false);

        if (!emailVerified) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이메일 인증을 먼저 완료해 주세요."
            );
        }

        if (userRepository.existsByNickname(request.nickname().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 사용 중인 닉네임입니다."
            );
        }

        if (userRepository.existsByUsername(request.username())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 사용 중인 아이디입니다."
            );
        }

        User user = new User();
        user.setUsername(request.username());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setNickname(request.nickname().trim());
        user.setEmail(email);

        User saved = userRepository.save(user);

        emailVerificationRepository
                .findTopByEmailAndPurposeOrderByIdDesc(email, "SIGNUP")
                .ifPresent(v -> {
                    v.setVerified(false);
                    v.setExpiresAt(LocalDateTime.now());
                    emailVerificationRepository.save(v);
                });

        return new SignupResponse(
                saved.getId(),
                saved.getUsername(),
                saved.getNickname()
        );
    }

    // 로그인 요청
    public record LoginRequest(
            String username,
            String password
    ) {}

    // 로그인
    @PostMapping("/login")
    public SignupResponse login(
            @RequestBody LoginRequest request,
            HttpSession session
    ) {

        User user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "아이디 또는 비밀번호가 올바르지 않습니다."
                ));

        if (!passwordEncoder.matches(
                request.password(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "아이디 또는 비밀번호가 올바르지 않습니다."
            );
        }

        session.setAttribute("userId", user.getId());

        return new SignupResponse(
                user.getId(),
                user.getUsername(),
                user.getNickname()
        );
    }

    // 현재 로그인 사용자 확인
    @GetMapping("/me")
    public SignupResponse me(HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "로그인이 필요합니다."
            );
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "사용자를 찾을 수 없습니다."
                ));

        return new SignupResponse(
                user.getId(),
                user.getUsername(),
                user.getNickname()
        );
    }

    // 로그아웃
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpSession session) {
        session.invalidate();
    }

    // 아이디 찾기
    @Transactional
    @PostMapping("/recovery/find-id")
    public Map<String, String> findId(
            @RequestBody Map<String, String> request
    ) {
        String email = request.get("email");
        String code = request.get("code");

        if (email == null || email.isBlank()
                || code == null || !code.matches("\\d{6}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이메일과 인증번호를 확인해 주세요."
            );
        }

        email = email.trim();

        if (!service.verifyRecoveryCode(email, code)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "인증번호가 틀렸거나 만료되었습니다."
            );
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "가입된 계정이 없습니다."
                ));

        return Map.of(
                "username", user.getUsername()
        );
    }

    // 비밀번호 재설정
    @Transactional
    @PostMapping("/recovery/reset-password")
    public Map<String, String> resetPassword(
            @RequestBody Map<String, String> request,
            HttpSession session
    ) {
        String email = request.get("email");
        String code = request.get("code");
        String newPassword = request.get("newPassword");

        if (email == null || email.isBlank()
                || code == null || !code.matches("\\d{6}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이메일과 인증번호를 확인해 주세요."
            );
        }

        if (newPassword == null
                || newPassword.isBlank()
                || newPassword.length() < 8
                || newPassword.getBytes(
                java.nio.charset.StandardCharsets.UTF_8
        ).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "비밀번호는 8자 이상, 72바이트 이하로 입력해 주세요."
            );
        }

        email = email.trim();

        if (!service.verifyRecoveryCode(email, code)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "인증번호가 틀렸거나 만료되었습니다."
            );
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "가입된 계정이 없습니다."
                ));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        session.invalidate();

        return Map.of(
                "message", "비밀번호가 성공적으로 변경되었습니다."
        );
    }
}