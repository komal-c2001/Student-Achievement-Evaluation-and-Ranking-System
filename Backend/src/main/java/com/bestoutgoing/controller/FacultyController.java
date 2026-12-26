
package com.bestoutgoing.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.bestoutgoing.entity.Role;
import com.bestoutgoing.entity.User;
import com.bestoutgoing.repository.UserRepository;
import com.bestoutgoing.service.EmailService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/faculty")
@RequiredArgsConstructor
public class FacultyController {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    // Common password for all newly created faculty

    public record FacultyResponse(
        Long id,
        String name,
        String email,
        boolean active
    ) {}

    public record FacultyRequest(
        String name,
        String email,
        String password
    ) {}

    // GET: Display all faculty
    @GetMapping
    public List<FacultyResponse> all() {

        return users.findByRole(Role.FACULTY)
            .stream()
            .map(user -> new FacultyResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.isActive()
            ))
            .toList();
    }

    // POST: Add faculty with common password
    @PostMapping
    public ResponseEntity<?> addFaculty(
            @RequestBody FacultyRequest request) {

        if (request.name() == null || request.name().isBlank()
                || request.email() == null || request.email().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Enter faculty name and email."
            );
        }

        String email = request.email().trim().toLowerCase();

        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This email is already registered."
            );
        }

        User user = new User();

        user.setName(request.name().trim());
        user.setEmail(email);

        // Same encrypted password for every new faculty account
        user.setPassword(
            passwordEncoder.encode(user.getPassword())
        );

        user.setRole(Role.FACULTY);
        user.setActive(true);

        User savedUser = users.save(user);

        String emailStatus;

        try {
            emailService.sendFacultyWelcome(
                savedUser.getName(),
                savedUser.getEmail()
            );

            emailStatus = "Faculty added and email notification sent.";

        } catch (Exception ex) {

            emailStatus = "Faculty added, but email notification failed. Check SMTP settings.";

            System.err.println("Faculty email error: " + ex.getMessage());
        }

        FacultyResponse response = new FacultyResponse(
            savedUser.getId(),
            savedUser.getName(),
            savedUser.getEmail(),
            savedUser.isActive()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of(
                "message", emailStatus,
                "faculty", response
            ));
    }

    // PUT: Edit faculty
    @PutMapping("/{id}")
    public ResponseEntity<?> updateFaculty(
            @PathVariable Long id,
            @RequestBody FacultyRequest request) {

        User user = users.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Faculty member not found."
            ));

        if (user.getRole() != Role.FACULTY) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This account is not a faculty account."
            );
        }

        if (!user.isActive()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Cannot edit inactive faculty."
            );
        }

        if (request.name() == null || request.name().isBlank()
                || request.email() == null || request.email().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Enter faculty name and email."
            );
        }

        String email = request.email().trim().toLowerCase();

        boolean duplicateEmail = users.existsByEmail(email)
                && !user.getEmail().equalsIgnoreCase(email);

        if (duplicateEmail) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This email is already registered."
            );
        }

        user.setName(request.name().trim());
        user.setEmail(email);

        // Keep existing password when editing
        // Password is not changed by the edit operation

        User updatedUser = users.save(user);

        FacultyResponse response = new FacultyResponse(
            updatedUser.getId(),
            updatedUser.getName(),
            updatedUser.getEmail(),
            updatedUser.isActive()
        );

        return ResponseEntity.ok(
            Map.of(
                "message", "Faculty updated successfully.",
                "faculty", response
            )
        );
    }

    // DELETE: Deactivate faculty
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFaculty(@PathVariable Long id) {

        User user = users.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Faculty member not found."
            ));

        if (user.getRole() != Role.FACULTY) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This account is not a faculty account."
            );
        }

        if (!user.isActive()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Faculty member is already inactive."
            );
        }

        user.setActive(false);
        users.save(user);

        return ResponseEntity.ok(
            Map.of("message", "Faculty deactivated successfully.")
        );
    }
}
