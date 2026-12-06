package ems_backend.service;
import ems_backend.dto.EmployeeDto;
import ems_backend.dto.PagedResponse;
import org.springframework.data.domain.Pageable;

public interface EmployeeService {
        EmployeeDto createEmployee(EmployeeDto employeeDto );
        EmployeeDto getEmployeeById(Long employeeId);
        PagedResponse<EmployeeDto> getEmployees(String search, Pageable pageable);
        EmployeeDto updateEmployee(Long employeeId,EmployeeDto updateEmployee);
        void deleteEmployee (Long employeeId);

}
