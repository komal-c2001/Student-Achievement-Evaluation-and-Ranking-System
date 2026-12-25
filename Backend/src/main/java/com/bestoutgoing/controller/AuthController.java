
package com.bestoutgoing.controller;
import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bestoutgoing.dto.AuthDtos.AuthResponse;
import com.bestoutgoing.dto.AuthDtos.LoginRequest;
import com.bestoutgoing.dto.ResetPasswordRequest;
import com.bestoutgoing.dto.SendOtpRequest;
import com.bestoutgoing.service.AuthService;
import com.bestoutgoing.service.ForgotPasswordService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final ForgotPasswordService forgotPasswordService;

    // LOGIN API
    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest request) {

        return authService.login(request);
    }

    // SEND OTP API
@PostMapping("/forgot-password/send-otp")
public Map<String, String> sendOtp(
        @Valid @RequestBody SendOtpRequest request) {

    forgotPasswordService.sendOtp(request.getEmail());

    return Map.of(
        "message", "OTP sent successfully to your email"
    );
}

// RESET PASSWORD API
@PostMapping("/forgot-password/reset")
public Map<String, String> resetPassword(
        @Valid @RequestBody ResetPasswordRequest request) {

    forgotPasswordService.resetPassword(request);

    return Map.of(
        "message", "Password changed successfully"
    );
    }
}