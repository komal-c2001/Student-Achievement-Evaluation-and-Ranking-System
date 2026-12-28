package com.bestoutgoing.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class StudentDtos {

    public record StudentRequest(

        @NotBlank(message = "Roll number is required")
        String rollNo,

        @NotBlank(message = "Student name is required")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,

        @NotBlank(message = "Semester is required")
        @Pattern(
            regexp = "Semester [1-4]",
            message = "Semester must be between 1 and 4"
        )
        String semester

    ) {}

    public record StudentResponse(
        Long id,
        String rollNo,
        String name,
        String email,
        String semester
    ) {}
}