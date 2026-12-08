package ems_backend.mapper;
import ems_backend.dto.EmployeeDto;
import ems_backend.entity.Employee;



public class EmployeeMapper {
    public static EmployeeDto mapToEmployeeDto(Employee employee) {
        Long deptId = employee.getDepartment() != null ? employee.getDepartment().getId() : null;
        String deptName = employee.getDepartment() != null ? employee.getDepartment().getName() : null;
        return new EmployeeDto(
                employee.getId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail(),
                deptId,
                deptName
        );
    }

    public static Employee mapToEmployee(EmployeeDto employeeDto) {
        return new Employee(
                employeeDto.getId(),
                employeeDto.getFirstName(),
                employeeDto.getLastName(),
                employeeDto.getEmail()
        );
    }
}





