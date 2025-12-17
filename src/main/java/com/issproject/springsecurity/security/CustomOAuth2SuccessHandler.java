package com.issproject.springsecurity.security;

import com.issproject.springsecurity.entity.Employee;
import com.issproject.springsecurity.service.EmployeeService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.provisioning.JdbcUserDetailsManager;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Collections;
import java.util.UUID;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@Component
public class CustomOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    @Autowired
    @Lazy // Break circular dependency: SecurityConfig -> this -> userDetailsManager (in SecurityConfig)
    private JdbcUserDetailsManager userDetailsManager;

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    @Lazy // Prevents a potential circular dependency during startup
    private PasswordEncoder passwordEncoder;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException {

        // 1. Extract User Details from Google
        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
        assert oauthUser != null;
        String email = oauthUser.getAttribute("email");
        String name = oauthUser.getAttribute("name");

        // 2. Auto-Register User if not in DB
        if (!userDetailsManager.userExists(email)) {
            // Create System User (users table)
            UserDetails newUser = User.builder()
                    .username(email) // System ID is Email
                    .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .authorities(Collections.singletonList(new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_EMPLOYEE")))
                    .build();
            userDetailsManager.createUser(newUser);

            // Create Employee Profile (employee table)
            Employee employee = new Employee();
            employee.setFirstName(name != null ? name : "Google User");
            employee.setLastName("External");
            employee.setEmail(email); // AES Encryptor will automatically encrypt this
            employeeService.save(employee);
        }

        // 3. Manually Create the Session (The "Opaque Token")
        UserDetails userDetails = userDetailsManager.loadUserByUsername(email);

        // Create a standard authentication token
        Authentication newAuth = new UsernamePasswordAuthenticationToken(
                userDetails,
                null,
                userDetails.getAuthorities()
        );

        // Set it in the Context
        SecurityContextHolder.getContext().setAuthentication(newAuth);

        // Save it to the HTTP Session, binding the user to the JSESSIONID cookie
        HttpSession session = request.getSession(true);
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, SecurityContextHolder.getContext());

        // 4. Redirect to Dashboard
        response.sendRedirect("/Dashboard/index.html");
    }
}