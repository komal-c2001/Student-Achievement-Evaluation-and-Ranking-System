
package com.bestoutgoing.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.bestoutgoing.entity.Achievement;
import com.bestoutgoing.entity.Semester;
import com.bestoutgoing.repository.AchievementRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/achievements")
@RequiredArgsConstructor
public class AchievementController {

    private final AchievementRepository achievements;

    public record AchievementRequest(

        @NotBlank(message = "Title is required")
        String title,

        @NotBlank(message = "Category is required")
        String category,

        @NotNull(message = "Semester is required")
        Semester semester,

        @NotNull(message = "Maximum marks are required")
        @Positive(message = "Maximum marks must be greater than zero")
        Double maxMarks

    ) {}

    // GET: Get all achievements
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Achievement> all(
            @RequestParam(required = false) Semester semester) {

        return semester == null
                ? achievements.findAll()
                : achievements.findBySemester(semester);
    }

    // POST: Create achievement
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Achievement> create(
            @Valid @RequestBody AchievementRequest r) {

        checkDuplicate(r, null);

        Achievement a = new Achievement();

        copy(r, a);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(achievements.save(a));
    }

    // PUT: Update achievement
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Achievement update(
            @PathVariable Long id,
            @Valid @RequestBody AchievementRequest r) {

        Achievement a = achievements.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Achievement not found"
                    )
                );

        checkDuplicate(r, id);

        copy(r, a);

        return achievements.save(a);
    }

    // DELETE: Delete achievement
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(
            @PathVariable Long id) {

        Achievement a = achievements.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Achievement not found"
                    )
                );

        achievements.delete(a);

        return ResponseEntity.ok(
                "Achievement deleted successfully"
        );
    }

    // Check duplicate achievement
    private void checkDuplicate(
            AchievementRequest r, Long id) {

        boolean exists = id == null
                ? achievements.existsByTitleIgnoreCaseAndSemester(
                    r.title().trim(), r.semester())
                : achievements.existsByTitleIgnoreCaseAndSemesterAndIdNot(
                    r.title().trim(), r.semester(), id);

        if (exists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Achievement already exists in this semester"
            );
        }
    }

    // Copy request data into entity
    private void copy(
            AchievementRequest r, Achievement a) {

        a.setTitle(r.title().trim());
        a.setCategory(r.category());
        a.setSemester(r.semester());
        a.setMaxMarks(r.maxMarks());
    }
}
