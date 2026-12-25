
package com.bestoutgoing.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.bestoutgoing.entity.PasswordResetOtp;
import com.bestoutgoing.entity.User;
import com.bestoutgoing.repository.PasswordResetOtpRepository;
import com.bestoutgoing.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ForgotPasswordService {

    private final PasswordResetOtpRepository otpRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    private final SecureRandom random = new SecureRandom();

    // SEND OTP
    @Transactional
    public void sendOtp(String email) {

        email = email.trim().toLowerCase();

        Optional<User> user = userRepository.findByEmail(email);

        if (user.isEmpty()) {
            throw new RuntimeException("Email is not registered");
        }

        Optional<PasswordResetOtp> existing =
                otpRepository.findByEmail(email);

        // Allow resend only after 60 seconds
        if (existing.isPresent() &&
                existing.get().getCreatedAt()
                    .isAfter(LocalDateTime.now().minusSeconds(60))) {

            throw new RuntimeException(
                    "Please wait 60 seconds before requesting another OTP");
        }

        String otp = String.format("%06d",
                random.nextInt(1_000_000));

        PasswordResetOtp resetOtp = existing.orElseGet(
                PasswordResetOtp::new);

        resetOtp.setEmail(email);
        resetOtp.setOtpHash(passwordEncoder.encode(otp));
        resetOtp.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        resetOtp.setCreatedAt(LocalDateTime.now());
        resetOtp.setAttempts(0);

        otpRepository.save(resetOtp);

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setTo(email);
            message.setSubject("Best Outgoing MCA Portal - Password Reset");

            message.setText(
                "Hello,\n\n" +
                "Your password reset OTP is: " + otp + "\n\n" +
                "This OTP is valid for 5 minutes.\n" +
                "Do not share this OTP with anyone.\n\n" +
                "Best Outgoing MCA Student Portal"
            );

            mailSender.send(message);

        } catch (Exception e) {

            otpRepository.deleteByEmail(email);

            throw new RuntimeException(
                    "Unable to send OTP email. Please try again.");
        }
    }

    // VERIFY OTP AND RESET PASSWORD
    @Transactional
    public void resetPassword(
            com.bestoutgoing.dto.ResetPasswordRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        PasswordResetOtp resetOtp = otpRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "OTP not found. Please request a new OTP."));

        // Check expiry
        if (resetOtp.getExpiryTime().isBefore(LocalDateTime.now())) {

            otpRepository.deleteByEmail(email);

            throw new RuntimeException(
                    "OTP expired. Please request a new OTP.");
        }

        // Maximum 5 attempts
        if (resetOtp.getAttempts() >= 5) {

            otpRepository.deleteByEmail(email);

            throw new RuntimeException(
                    "Maximum OTP attempts exceeded. Request a new OTP.");
        }

        // Verify OTP
        if (!passwordEncoder.matches(
                request.getOtp(), resetOtp.getOtpHash())) {

            resetOtp.setAttempts(resetOtp.getAttempts() + 1);

            otpRepository.save(resetOtp);

            throw new RuntimeException("Invalid OTP.");
        }

        // Find user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // Update password
        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        // Delete OTP after successful reset
        otpRepository.deleteByEmail(email);
    }
}
