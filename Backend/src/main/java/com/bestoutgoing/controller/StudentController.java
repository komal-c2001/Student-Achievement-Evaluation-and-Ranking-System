package com.bestoutgoing.controller;

import com.bestoutgoing.dto.StudentDtos.StudentRequest;
import com.bestoutgoing.dto.StudentDtos.StudentResponse;
import com.bestoutgoing.entity.Student;
import com.bestoutgoing.repository.StudentRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentRepository students;

    // Get all students
    @GetMapping
    public List<StudentResponse> getAllStudents() {

        return students.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Add a new student
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentResponse addStudent(
            @Valid @RequestBody StudentRequest request) {

        String rollNo = request.rollNo().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (students.existsByRollNo(rollNo)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Student roll number already exists"
            );
        }

        if (students.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Student email already exists"
            );
        }

        Student student = new Student();

        student.setRollNo(rollNo);
        student.setName(request.name().trim());
        student.setEmail(email);
        student.setSemester(request.semester());

        Student savedStudent = students.save(student);

        return toResponse(savedStudent);
    }

    // Convert entity into response DTO
    private StudentResponse toResponse(Student student) {

        return new StudentResponse(
            student.getId(),
            student.getRollNo(),
            student.getName(),
            student.getEmail(),
            student.getSemester()
        );
    }
}