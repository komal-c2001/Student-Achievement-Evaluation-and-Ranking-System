package com.bestoutgoing.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "marks", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "achievement_id"}))
@Getter @Setter @NoArgsConstructor
public class Mark {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "student_id")
    private Student student;
    @ManyToOne(optional = false) @JoinColumn(name = "achievement_id")
    private Achievement achievement;
    @Column(nullable = false) private double marks;
    @ManyToOne(optional = false) @JoinColumn(name = "entered_by")
    private User enteredBy;
}
