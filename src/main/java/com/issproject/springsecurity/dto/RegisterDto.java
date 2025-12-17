package com.issproject.springsecurity.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterDto {

    @NotBlank(message = "Display name is required")
    private String username; // This will hold the Display Name (First Name)

    @NotBlank(message = "Email is required for login")
    @Email(message = "Must be a valid email address")
    private String email;    // This will be the Login ID (System PK)

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}



