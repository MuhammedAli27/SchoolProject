// src/main/java/com/cityhelper/repository/ProblemRepository.java
package com.cityhelper.repository;

import com.cityhelper.model.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProblemRepository extends JpaRepository<Problem, Long> {
    List<Problem> findBySolved(boolean solved);
    List<Problem> findAll();
}