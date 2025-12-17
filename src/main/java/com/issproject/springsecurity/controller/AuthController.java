package com.issproject.springsecurity.controller;

import com.issproject.springsecurity.dto.RegisterDto;
import com.issproject.springsecurity.entity.Employee;
import com.issproject.springsecurity.service.EmployeeService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.JdbcUserDetailsManager;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JdbcUserDetailsManager userDetailsManager;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmployeeService employeeService;

    // ---------------------------------------------------------
    // LOGIN: Expects { "username": "email@test.com", "password": "123" }
    // ---------------------------------------------------------
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest, HttpServletRequest request) {
        try {
            // FIX: Map the JSON payload to variables
            String emailInput = loginRequest.get("username");
            String passwordInput = loginRequest.get("password");

            Authentication authenticationRequest = UsernamePasswordAuthenticationToken
                    .unauthenticated(emailInput, passwordInput); // Authenticate using Email as principal

            Authentication authenticationResponse = authenticationManager.authenticate(authenticationRequest);

            SecurityContextHolder.getContext().setAuthentication(authenticationResponse);

            HttpSession session = request.getSession(true);
            session.setAttribute(
                    HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                    SecurityContextHolder.getContext()
            );

            return ResponseEntity.ok(Map.of("message", "User logged in successfully"));
        } catch (Exception e) {
            // The console log below is used for debugging and should be removed before submission
            System.out.println("LOGIN FAILURE REASON: " + e.getMessage());
            e.printStackTrace();

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password")); // Return generic error
        }
    }

    // ---------------------------------------------------------
    // REGISTER: Expects { "username": "Display Name", "email": "login@id.com", "password": "123" }
    // -------------------------------------------------------------------------------------------
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterDto registerDto) {

        String email = registerDto.getEmail(); // The new unique ID

        // 1. Critical Validation (Using Email as the unique username)
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required for login"));
        }

        if (userDetailsManager.userExists(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "Email already registered"));
        }

        // 2. Create the Login User (users table)
        UserDetails newUser = User.builder()
                .username(email) // <--- SYSTEM ID IS EMAIL
                .password(passwordEncoder.encode(registerDto.getPassword()))
                .roles("EMPLOYEE")
                .build();

        userDetailsManager.createUser(newUser);

        // 3. Create the Employee Data (employee table)
        Employee employee = getEmployeeProfile(registerDto);

        employeeService.save(employee);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "User registered successfully"));
    }

    // ---------------------------------------------------------
    // HELPER: Builds the Employee Entity
    // ---------------------------------------------------------
    private Employee getEmployeeProfile(RegisterDto registerDto) {
        Employee employee = new Employee();

        // 1. Display Name: Uses the DTO's username field (e.g., "Bahy")
        String fName = registerDto.getUsername();
        String lName = "User"; // Placeholder last name

        // 2. Email: Uses the DTO's email field
        // NOTE: The @Convert on the Employee entity handles the AES encryption on save.
        String email = registerDto.getEmail();

        employee.setFirstName(fName);
        employee.setLastName(lName);
        employee.setEmail(email);

        return employee;
    }

    // -------------------------------
    // LOGOUT (Remains Unchanged)
    // -------------------------------
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        SecurityContextHolder.clearContext();

        return ResponseEntity.ok(Map.of("message", "User logged out successfully"));
    }
}