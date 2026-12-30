package com.bestoutgoing.repository;
import com.bestoutgoing.entity.Mark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
public interface MarkRepository extends JpaRepository<Mark, Long> {
    List<Mark> findByStudentId(Long studentId);
    List<Mark> findByAchievementId(Long achievementId);
    boolean existsByStudentIdAndAchievementId(Long studentId, Long achievementId);

     @Query(value = """
    SELECT COUNT(DISTINCT m.student_id)
    FROM marks m
    JOIN achievements a ON m.achievement_id = a.id
    WHERE a.semester = :semester
    """, nativeQuery = true)
long countDistinctStudentsBySemester(@Param("semester") String semester);

    @Query("""
    SELECT m.student.name, AVG(m.marks)
    FROM Mark m
    GROUP BY m.student.id, m.student.name
    ORDER BY AVG(m.marks) DESC
""")
List<Object[]> findStudentAverageScores();
}
