package com.bestoutgoing.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bestoutgoing.entity.Student;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByRollNo(String rollNo);

    boolean existsByEmail(String email);
    
}