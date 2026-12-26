package com.bestoutgoing.dto;

import java.util.List;

public class DashboardResponse {

    private long totalStudents;
    private long totalFaculty;
    private long totalAchievements;
    private long totalSemesters;

    private List<SemesterProgress> semesterProgress;
    private List<TopStudent> topStudents;

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalFaculty() {
        return totalFaculty;
    }

    public void setTotalFaculty(long totalFaculty) {
        this.totalFaculty = totalFaculty;
    }

    public long getTotalAchievements() {
        return totalAchievements;
    }

    public void setTotalAchievements(long totalAchievements) {
        this.totalAchievements = totalAchievements;
    }

    public long getTotalSemesters() {
        return totalSemesters;
    }

    public void setTotalSemesters(long totalSemesters) {
        this.totalSemesters = totalSemesters;
    }

    public List<SemesterProgress> getSemesterProgress() {
        return semesterProgress;
    }

    public void setSemesterProgress(List<SemesterProgress> semesterProgress) {
        this.semesterProgress = semesterProgress;
    }

    public List<TopStudent> getTopStudents() {
        return topStudents;
    }

    public void setTopStudents(List<TopStudent> topStudents) {
        this.topStudents = topStudents;
    }

    public static class SemesterProgress {
        private int semester;
        private int progress;

        public SemesterProgress(int semester, int progress) {
            this.semester = semester;
            this.progress = progress;
        }

        public int getSemester() {
            return semester;
        }

        public int getProgress() {
            return progress;
        }
    }

    public static class TopStudent {
        private int rank;
        private String name;
        private double score;

        public TopStudent(int rank, String name, double score) {
            this.rank = rank;
            this.name = name;
            this.score = score;
        }

        public int getRank() {
            return rank;
        }

        public String getName() {
            return name;
        }

        public double getScore() {
            return score;
        }
    }
}