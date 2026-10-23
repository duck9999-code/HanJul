package com.example.demo;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {

    private final JavaMailSender mailSender;

    public MailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendTestMail(String to) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("[한줄] 이메일 발송 테스트");
        message.setText("안녕하세요! 한줄 이메일 발송 테스트입니다. 🐱");

        mailSender.send(message);
    }
    public void sendVerificationCode(String to, String code) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(to);
        message.setSubject("[한줄] 이메일 인증번호");
        message.setText(
                "안녕하세요! 한줄입니다. 🐱\n\n" +
                        "이메일 인증번호는 [" + code + "] 입니다.\n\n" +
                        "인증번호는 5분 동안 유효합니다."
        );

        mailSender.send(message);
    }
}