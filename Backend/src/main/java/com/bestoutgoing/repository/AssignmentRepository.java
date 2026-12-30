
package com.bestoutgoing.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bestoutgoing.entity.TeacherAssignment;

public interface AssignmentRepository
        extends JpaRepository<TeacherAssignment, Long> {

    // Find assignments by faculty ID
    List<TeacherAssignment> findByFacultyId(Long facultyId);

    // Check duplicate faculty + achievement + semester
    boolean existsByFacultyIdAndAchievementId(
        Long facultyId,
        Long achievementId
    );
}
