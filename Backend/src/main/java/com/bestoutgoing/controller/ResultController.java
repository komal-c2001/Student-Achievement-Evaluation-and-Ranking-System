package com.bestoutgoing.controller;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bestoutgoing.entity.Achievement;
import com.bestoutgoing.entity.Mark;
import com.bestoutgoing.entity.Semester;
import com.bestoutgoing.entity.Student;
import com.bestoutgoing.repository.AchievementRepository;
import com.bestoutgoing.repository.MarkRepository;
import com.bestoutgoing.repository.StudentRepository;

import lombok.RequiredArgsConstructor;

@RestController @RequestMapping("/api/results") @RequiredArgsConstructor
public class ResultController {
    private final StudentRepository students;
    private final MarkRepository marks;
    private final AchievementRepository achievements;

    public record SemesterResult(Long studentId, String rollNumber, String studentName,
                                 String semester, double obtainedMarks, double totalMarks, double percentage) {}
    public record FinalResult(Long studentId, String rollNumber, String studentName,
                              double semester1, double semester2, double semester3,
                              double semester4, double finalPercentage) {}

    @GetMapping("/semester/{semester}")
    public List<SemesterResult> semester(@PathVariable Semester semester) {
        List<SemesterResult> result = new ArrayList<>();
        for (Student student : students.findAll()) {
            double obtained = 0, total = 0;
            for (Achievement a : achievements.findBySemester(semester)) {
                total += a.getMaxMarks();
                marks.findByStudentId(student.getId()).stream()
                    .filter(m -> m.getAchievement().getId().equals(a.getId()))
                    .findFirst().ifPresent(m -> {});
                for (Mark m : marks.findByStudentId(student.getId())) {
                    if (m.getAchievement().getId().equals(a.getId())) obtained += m.getMarks();
                }
            }
            double pct = total == 0 ? 0 : round(obtained * 100.0 / total);
            result.add(new SemesterResult(student.getId(), student.getRollNo(), student.getName(),
                    semester.name(), round(obtained), round(total), pct));
        }
        result.sort(Comparator.comparingDouble(SemesterResult::percentage).reversed());
        return result;
    }

    @GetMapping("/ranking")
    public List<FinalResult> ranking() {
        List<FinalResult> list = new ArrayList<>();
        for (Student s : students.findAll()) {
            double[] p = new double[4];
            Semester[] semesters = Semester.values();
            for (int i = 0; i < 4; i++) {
                double obtained = 0, total = 0;
                for (Achievement a : achievements.findBySemester(semesters[i])) {
                    total += a.getMaxMarks();
                    for (Mark m : marks.findByStudentId(s.getId()))
                        if (m.getAchievement().getId().equals(a.getId())) obtained += m.getMarks();
                }
                p[i] = total == 0 ? 0 : obtained * 100.0 / total;
            }
            double finalPct = (p[0] + p[1] + p[2] + p[3]) / 4.0;
            list.add(new FinalResult(s.getId(), s.getRollNo(), s.getName(),
                    round(p[0]), round(p[1]), round(p[2]), round(p[3]), round(finalPct)));
        }
        list.sort(Comparator.comparingDouble(FinalResult::finalPercentage).reversed());
        return list;
    }
    private double round(double n) { return Math.round(n * 100.0) / 100.0; }
}
