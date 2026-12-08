package ems_backend.mapper;

import ems_backend.dto.DepartmentDto;
import ems_backend.entity.Department;

public class DepartmentMapper {
    public static DepartmentDto mapToDepartmentDto(Department department, long employeeCount) {
        return new DepartmentDto(
                department.getId(),
                department.getName(),
                department.getDescription(),
                employeeCount
        );
    }

    public static Department mapToDepartment(DepartmentDto departmentDto) {
        return new Department(
                departmentDto.getId(),
                departmentDto.getName(),
                departmentDto.getDescription()
        );
    }
}
