
package com.bestoutgoing.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.server.ResponseStatusException;

import com.bestoutgoing.entity.Achievement;
import com.bestoutgoing.entity.Role;
import com.bestoutgoing.entity.TeacherAssignment;
import com.bestoutgoing.entity.User;

import com.bestoutgoing.repository.AchievementRepository;
import com.bestoutgoing.repository.AssignmentRepository;
import com.bestoutgoing.repository.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class AssignmentController {

    private final UserRepository users;
    private final AssignmentRepository assignments;
    private final AchievementRepository achievements;

    // Request body
    public record AssignmentRequest(

        @NotNull
        Long facultyId,

        @NotNull
        Long achievementId,

        @NotNull
        @Min(1)
        @Max(4)
        Integer semester

    ) {}

    // Response body
    public record AssignmentResponse(
        Long id,
        Long facultyId,
        String facultyName,
        Long achievementId,
        String achievementTitle,
        Integer semester
    ) {}

    // GET: All assignments for admin,
    // only own assignments for faculty
    @GetMapping
    public List<AssignmentResponse> all(Authentication auth) {

        User caller = current(auth);

        List<TeacherAssignment> list =
            caller.getRole() == Role.ADMIN
                ? assignments.findAll()
                : assignments.findByFacultyId(caller.getId());

        return list.stream()
            .map(this::convertToResponse)
            .toList();
    }

    // POST: Assign faculty to achievement
    @PostMapping
    public ResponseEntity<AssignmentResponse> create(
            @Valid @RequestBody AssignmentRequest r,
            Authentication auth) {

        User caller = current(auth);

        if (caller.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only admin can create assignments"
            );
        }

        if (r.semester() < 1 ||
            r.semester() > 4) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Semester must be between 1 and 4"
            );
        }

        User faculty = users.findById(r.facultyId())
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Faculty not found"
                )
            );

        if (faculty.getRole() != Role.FACULTY) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Selected user is not faculty"
            );
        }

        Achievement achievement =
            achievements.findById(r.achievementId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Achievement not found"
                    )
                );

        // Prevent duplicate assignment in same semester
        if (assignments
                .existsByFacultyIdAndAchievementId(
                    faculty.getId(),
                    achievement.getId()
                )) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Assignment already exists for this semester"
            );
        }

        TeacherAssignment assignment = new TeacherAssignment();

        assignment.setFaculty(faculty);
        assignment.setAchievement(achievement);
        assignment.setSemester(r.semester());

        TeacherAssignment saved = assignments.save(assignment);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(convertToResponse(saved));
    }

    // DELETE: Delete assignment
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            Authentication auth) {

        User caller = current(auth);

        if (caller.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only admin can delete assignments"
            );
        }

        TeacherAssignment assignment =
            assignments.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Assignment not found"
                    )
                );

        assignments.delete(assignment);

        return ResponseEntity.noContent().build();
    }

    // Convert entity to response
    private AssignmentResponse convertToResponse(
            TeacherAssignment a) {

        return new AssignmentResponse(
            a.getId(),
            a.getFaculty().getId(),
            a.getFaculty().getName(),
            a.getAchievement().getId(),
            a.getAchievement().getTitle(),
            a.getSemester()
        );
    }

    // Get logged-in user
    private User current(Authentication auth) {

        if (auth == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED
            );
        }

        return users.findByEmail(auth.getName())
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED
                )
            );
    }
}
