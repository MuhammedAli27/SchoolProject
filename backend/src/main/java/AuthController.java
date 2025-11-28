// src/main/java/com/cityhelper/controller/AuthController.java
package com.cityhelper.controller;

import com.cityhelper.model.User;
import com.cityhelper.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5500") // для Live Server
public class AuthController {

    @Autowired
    AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestParam String name,
                                      @RequestParam String email,
                                      @RequestParam String password) {
        try {
            User user = authService.registerUser(name, email, password);
            return ResponseEntity.ok()
                .header("Access-Control-Allow-Credentials", "true")
                .body("{\"message\":\"Успешная регистрация!\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestParam String email,
                                   @RequestParam String password) {
        try {
            User user = authService.loginUser(email, password);
            return ResponseEntity.ok()
                .header("Access-Control-Allow-Credentials", "true")
                .body("{\"name\":\"" + user.getName() + "\", \"email\":\"" + user.getEmail() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }
}