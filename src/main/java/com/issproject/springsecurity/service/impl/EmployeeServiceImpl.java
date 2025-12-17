package com.issproject.springsecurity.service.impl;

import com.issproject.springsecurity.entity.Employee;
import com.issproject.springsecurity.repository.EmployeeRepository;
import com.issproject.springsecurity.service.EmployeeService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;

    @Autowired
    public EmployeeServiceImpl(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public List<Employee> findAll() {
        return employeeRepository.findAll();
    }

    @Override
    public Employee findById(int id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee ID " + id + " not found"));
    }

    @Override
    public Employee save(Employee employee) {
        return employeeRepository.save(employee);
    }

    @Override
    public void deleteById(int id) {
        // Check if exists before deleting
        employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee ID " + id + " not found"));

        employeeRepository.deleteById(id);
    }
}
