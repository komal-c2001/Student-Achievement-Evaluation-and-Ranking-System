package com.bestoutgoing.service;

import com.bestoutgoing.dto.DashboardResponse;
import com.bestoutgoing.entity.Role;

import com.bestoutgoing.repository.StudentRepository;
import com.bestoutgoing.repository.UserRepository;
import com.bestoutgoing.repository.AchievementRepository;
import com.bestoutgoing.repository.MarkRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final AchievementRepository achievementRepository;
    private final MarkRepository markRepository;

    public DashboardResponse getDashboardSummary() {

        DashboardResponse response = new DashboardResponse();

        // 1. Total Students
        response.setTotalStudents(
            studentRepository.count()
        );

        // 2. Total Faculty
        response.setTotalFaculty(
            userRepository.countByRole(Role.FACULTY)
        );

        // 3. Total Achievements
        response.setTotalAchievements(
            achievementRepository.count()
        );

        // 4. Total Semesters
        response.setTotalSemesters(4);

        // 5. Semester Progress
        List<DashboardResponse.SemesterProgress> progressList =
            new ArrayList<>();

        long totalStudents = studentRepository.count();

        for (int semester = 1; semester <= 4; semester++) {

            String semesterName = "Sem " + semester;

            long studentsWithMarks =
                markRepository.countDistinctStudentsBySemester(
                    semesterName
                );

            int progress = 0;

            if (totalStudents > 0) {
                progress = (int) Math.round(
                    studentsWithMarks * 100.0 / totalStudents
                );
            }

            progressList.add(
                new DashboardResponse.SemesterProgress(
                    semester,
                    progress
                )
            );
        }

        response.setSemesterProgress(progressList);

        // 6. Top Three Students
        List<Object[]> results =
            markRepository.findStudentAverageScores();

        List<DashboardResponse.TopStudent> topStudents =
            new ArrayList<>();

        int rank = 1;

        for (Object[] row : results) {

            if (rank > 3) {
                break;
            }

            String studentName = (String) row[0];
            double score = ((Number) row[1]).doubleValue();

            topStudents.add(
                new DashboardResponse.TopStudent(
                    rank,
                    studentName,
                    score
                )
            );

            rank++;
        }

        response.setTopStudents(topStudents);

        return response;
    }
}