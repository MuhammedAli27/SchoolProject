// src/main/java/com/cityhelper/controller/ProblemController.java
package com.cityhelper.controller;

import com.cityhelper.model.Problem;
import com.cityhelper.model.User;
import com.cityhelper.service.ProblemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/problems")
@CrossOrigin(origins = "http://localhost:5500")
public class ProblemController {

    @Autowired
    ProblemService problemService;

    @PostMapping("/report")
    public ResponseEntity<?> reportProblem(@RequestBody Map<String, Object> payload) {
        try {
            String desc = (String) payload.get("description");
            Double lat = ((Number) payload.get("lat")).doubleValue();
            Double lon = ((Number) payload.get("lon")).doubleValue();

            // В реальном проекте — получать user из JWT токена
            User mockUser = new User();
            mockUser.setId(1L);
            mockUser.setName("Null");

            Problem problem = problemService.createProblem(desc, lat, lon, mockUser);
            return ResponseEntity.ok().body("{\"message\":\"Проблема отправлена!\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<Problem>> getAllProblems() {
        return ResponseEntity.ok(problemService.getAllProblems());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        return ResponseEntity.ok(Map.of(
            "total", problemService.getProblemsCount(),
            "solved", problemService.getSolvedCount()
        ));
    }
}