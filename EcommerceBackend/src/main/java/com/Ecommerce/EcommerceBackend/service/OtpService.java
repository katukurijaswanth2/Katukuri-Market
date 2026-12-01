package com.Ecommerce.EcommerceBackend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class OtpService {

    private static final Duration OTP_TTL = Duration.ofMinutes(5);
    private static final Duration RESEND_COOLDOWN = Duration.ofSeconds(60);
    private static final int MAX_ATTEMPTS = 5;

    private static final String OTP_KEY = "otp:code:";
    private static final String ATTEMPTS_KEY = "otp:attempts:";
    private static final String COOLDOWN_KEY = "otp:cooldown:";

    private final StringRedisTemplate redis;
    private final EmailService emailService;
    private final SecureRandom random = new SecureRandom();

    public void sendOtp(String rawEmail) {
        String email = normalize(rawEmail);

        // Atomic cooldown: only one request wins within the window
        Boolean acquired = redis.opsForValue()
                .setIfAbsent(COOLDOWN_KEY + email, "1", RESEND_COOLDOWN);
        if (!Boolean.TRUE.equals(acquired)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Please wait before requesting another OTP");
        }

        String otp = String.format("%06d", random.nextInt(1_000_000));

        try {
            emailService.sendOtp(email, otp);
        } catch (Exception e) {
            redis.delete(COOLDOWN_KEY + email); // let the user retry
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Could not send OTP to this email address");
        }

        // Store only after the mail was sent successfully
        redis.opsForValue().set(OTP_KEY + email, hash(email, otp), OTP_TTL);
        redis.delete(ATTEMPTS_KEY + email);
    }

    public void verifyOtp(String rawEmail, String otp) {
        String email = normalize(rawEmail);

        String storedHash = redis.opsForValue().get(OTP_KEY + email);
        if (storedHash == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "OTP expired or not requested");
        }

        Long attempts = redis.opsForValue().increment(ATTEMPTS_KEY + email);
        if (attempts != null && attempts == 1) {
            redis.expire(ATTEMPTS_KEY + email, OTP_TTL);
        }
        if (attempts != null && attempts > MAX_ATTEMPTS) {
            redis.delete(OTP_KEY + email);
            redis.delete(ATTEMPTS_KEY + email);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many wrong attempts. Request a new OTP");
        }

        boolean match = MessageDigest.isEqual(
                storedHash.getBytes(StandardCharsets.UTF_8),
                hash(email, otp).getBytes(StandardCharsets.UTF_8));

        if (!match) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP");
        }

        // One-time use
        redis.delete(OTP_KEY + email);
        redis.delete(ATTEMPTS_KEY + email);
        redis.delete(COOLDOWN_KEY + email);
    }

    private String normalize(String email) {
        return email.trim().toLowerCase();
    }

    private String hash(String email, String otp) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest((email + ":" + otp).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}