
package com.bestoutgoing.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bestoutgoing.entity.Achievement;
import com.bestoutgoing.entity.Semester;

public interface AchievementRepository
        extends JpaRepository<Achievement, Long> {

    // Find achievements by semester
    List<Achievement> findBySemester(Semester semester);

    // Check duplicate achievement in the same semester
    boolean existsByTitleIgnoreCaseAndSemester(
            String title, Semester semester);

    // Check duplicate while updating, excluding current ID
    boolean existsByTitleIgnoreCaseAndSemesterAndIdNot(
            String title, Semester semester, Long id);
}
