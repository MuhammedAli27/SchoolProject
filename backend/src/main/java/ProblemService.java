// src/main/java/com/cityhelper/service/ProblemService.java
package com.cityhelper.service;

import com.cityhelper.model.Problem;
import com.cityhelper.model.User;
import com.cityhelper.repository.ProblemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ProblemService {

    @Autowired
    ProblemRepository problemRepository;

    @Transactional
    public Problem createProblem(String description, Double lat, Double lon, User user) {
        Problem problem = new Problem();
        problem.setDescription(description);
        problem.setLat(lat);
        problem.setLon(lon);
        problem.setUser(user);
        return problemRepository.save(problem);
    }

    public List<Problem> getAllProblems() {
        return problemRepository.findAll();
    }

    public long getProblemsCount() {
        return problemRepository.count();
    }

    public long getSolvedCount() {
        return problemRepository.findBySolved(true).size();
    }
}