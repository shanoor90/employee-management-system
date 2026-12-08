package ems_backend.service;

import ems_backend.dto.DepartmentDto;
import ems_backend.dto.EmployeeDto;

import java.util.List;

public interface DepartmentService {
    DepartmentDto createDepartment(DepartmentDto departmentDto);

    List<DepartmentDto> getAllDepartments();

    DepartmentDto getDepartmentById(Long departmentId);

    DepartmentDto updateDepartment(Long departmentId, DepartmentDto updatedDepartment);

    void deleteDepartment(Long departmentId);

    List<EmployeeDto> getEmployeesByDepartment(Long departmentId);
}
