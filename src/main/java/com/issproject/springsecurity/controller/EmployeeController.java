package com.issproject.springsecurity.controller;

import com.issproject.springsecurity.entity.Employee;
import com.issproject.springsecurity.service.EmployeeService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private static final Logger logger = LoggerFactory.getLogger(EmployeeController.class);

    private final EmployeeService employeeService;

    @Autowired
    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // GET all employees
    @GetMapping
    public List<Employee> getEmployees() {
        return employeeService.findAll();
    }

    // GET employee by ID
    @GetMapping("/{id}")
    public Employee getEmployeeById(@PathVariable int id) {
        return employeeService.findById(id); // throws if not found
    }

    // ADD employee
    @PostMapping
    public Employee addEmployee(@Valid @RequestBody Employee employee) {

        String username = Objects.requireNonNull(
                SecurityContextHolder.getContext().getAuthentication()
        ).getName();

        logger.info("AUDIT: User '{}' is adding employee {} {}",
                username, employee.getFirstName(), employee.getLastName());

        return employeeService.save(employee);
    }

    // UPDATE employee
    @PutMapping("/{id}")
    public Employee updateEmployee(
            @PathVariable int id,
            @Valid @RequestBody Employee employee) {

        // IMPORTANT FIX — checks if employee exists
        employeeService.findById(id);  // <-- Throws "Employee ID X not found"

        String username = Objects.requireNonNull(
                SecurityContextHolder.getContext().getAuthentication()
        ).getName();

        logger.info("AUDIT: User '{}' is updating employee ID {}", username, id);

        employee.setId(id);
        return employeeService.save(employee);
    }

    // DELETE employee
    @DeleteMapping("/{id}")
    public void deleteEmployee(@PathVariable int id) {

        // IMPORTANT FIX — checks if employee exists
        employeeService.findById(id);  // <-- Throws "Employee ID X not found"

        String username = Objects.requireNonNull(
                SecurityContextHolder.getContext().getAuthentication()
        ).getName();

        logger.warn("SECURITY AUDIT: User '{}' DELETED employee ID {}", username, id);

        employeeService.deleteById(id);
    }
}
