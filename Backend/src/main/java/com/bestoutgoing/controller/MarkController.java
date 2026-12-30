package com.bestoutgoing.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.bestoutgoing.entity.Achievement;
import com.bestoutgoing.entity.Mark;
import com.bestoutgoing.entity.Role;
import com.bestoutgoing.entity.Student;
import com.bestoutgoing.entity.User;
import com.bestoutgoing.repository.AchievementRepository;
import com.bestoutgoing.repository.AssignmentRepository;
import com.bestoutgoing.repository.MarkRepository;
import com.bestoutgoing.repository.StudentRepository;
import com.bestoutgoing.repository.UserRepository;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.RequiredArgsConstructor;

@RestController @RequestMapping("/api/marks") @RequiredArgsConstructor
public class MarkController {
    private final MarkRepository marks;
    private final StudentRepository students;
    private final AchievementRepository achievements;
    private final AssignmentRepository assignments;
    private final UserRepository users;

    public record MarkRequest(@NotNull Long studentId, @NotNull Long achievementId,
                              @PositiveOrZero double marksObtained) {}

    @GetMapping("/student/{studentId}") public List<Mark> byStudent(@PathVariable Long studentId) {
        return marks.findByStudentId(studentId);
    }

    @PostMapping public ResponseEntity<Mark> enter(@RequestBody MarkRequest r, Authentication auth) {
        User faculty = users.findByEmail(auth.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Student student = students.findById(r.studentId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        Achievement achievement = achievements.findById(r.achievementId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Achievement not found"));
        
        if (r.marksObtained() > achievement.getMaxMarks())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Marks cannot exceed maximum marks");

        if (faculty.getRole() != Role.ADMIN &&
                !assignments.existsByFacultyIdAndAchievementId(faculty.getId(), achievement.getId()))

            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This achievement is not assigned to you");

        Mark mark = marks.findByStudentId(student.getId()).stream()
                .filter(m -> m.getAchievement().getId().equals(achievement.getId())).findFirst().orElseGet(Mark::new);
        mark.setStudent(student); mark.setAchievement(achievement);
        mark.setMarks(r.marksObtained()); mark.setEnteredBy(faculty);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(marks.save(mark));
    }
}
