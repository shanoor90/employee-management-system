package ems_backend.service;
import ems_backend.dto.EmployeeDto;
import java.util.List;

public interface EmployeeService {
        EmployeeDto createEmployee(EmployeeDto employeeDto );
        EmployeeDto getEmployeeById(Long employeeId);
        List<EmployeeDto> getAllEmployees();
        List<EmployeeDto> searchEmployees(String keyword);
        EmployeeDto updateEmployee(Long employeeId,EmployeeDto updateEmployee);
        void deleteEmployee (Long employeeId);

}
