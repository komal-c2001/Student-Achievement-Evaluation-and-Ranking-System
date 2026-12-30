package com.bestoutgoing.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "Faculty_assignments",
       uniqueConstraints = @UniqueConstraint(columnNames = {"faculty_id", "achievement_id"}))
@Getter @Setter @NoArgsConstructor
public class TeacherAssignment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "faculty_id")
    private User faculty;
    @ManyToOne(optional = false) @JoinColumn(name = "achievement_id")
    private Achievement achievement;
    @Column(nullable = false)
    private Integer semester;
}
