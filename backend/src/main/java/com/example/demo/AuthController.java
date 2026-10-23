package com.example.demo;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.servlet.http.HttpSession;



@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
        origins = {"http://localhost:3000", "https://hanjul-1.onrender.com"},
        allowCredentials = "true"
)

public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailVerificationRepository emailVerificationRepository;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailVerificationRepository emailVerificationRepository
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailVerificationRepository = emailVerificationRepository;
    }

    public record SignupRequest(
            String username,
            String password,
            String nickname,
            String email
    ) {}

    public record SignupResponse(
            Long id,
            String username,
            String nickname
    ) {}

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public SignupResponse signup(@RequestBody SignupRequest request) {

        if (request.username() == null || request.username().isBlank()
                || request.password() == null || request.password().isBlank()
                || request.nickname() == null || request.nickname().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "모든 항목을 입력해 주세요."
            );
        }

        if (request.email() == null || request.email().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "이메일을 입력해 주세요."
            );
        }

        if (userRepository.existsByEmail(request.email().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 가입된 이메일입니다."
            );
        }

        boolean emailVerified = emailVerificationRepository
                .findTopByEmailOrderByIdDesc(request.email().trim())
                .map(v -> v.isVerified()
                        && v.getExpiresAt().isAfter(java.time.LocalDateTime.now()))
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
                    HttpStatus.CONFLICT, "이미 사용 중인 아이디입니다."
            );
        }

        User user = new User();
        user.setUsername(request.username());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setNickname(request.nickname());
        user.setEmail(request.email());

        User saved = userRepository.save(user);

        emailVerificationRepository
                .findTopByEmailOrderByIdDesc(request.email().trim())
                .ifPresent(v -> {
                    v.setVerified(false);
                    emailVerificationRepository.save(v);
                });

        return new SignupResponse(
                saved.getId(),
                saved.getUsername(),
                saved.getNickname()
        );
    }

    public record LoginRequest(
            String username,
            String password
    ) {}

    @PostMapping("/login")
    public SignupResponse login(
            @RequestBody LoginRequest request,
            HttpSession session
    ) {

        User user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다."
                ));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다."
            );
        }

        session.setAttribute("userId", user.getId());

        return new SignupResponse(
                user.getId(),
                user.getUsername(),
                user.getNickname()
        );
    }
    @GetMapping("/me")
    public SignupResponse me(HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."
            );
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "사용자를 찾을 수 없습니다."
                ));

        return new SignupResponse(
                user.getId(),
                user.getUsername(),
                user.getNickname()
        );
    }
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpSession session) {
        session.invalidate();
    }
}