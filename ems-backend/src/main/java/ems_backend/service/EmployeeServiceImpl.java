package ems_backend.service;

import ems_backend.dto.EmployeeDto;
import ems_backend.dto.PagedResponse;
import ems_backend.entity.Department;
import ems_backend.entity.Employee;
import ems_backend.exception.ConflictException;
import ems_backend.exception.ResourceNotFoundException;
import ems_backend.mapper.EmployeeMapper;
import ems_backend.repository.DepartmentRepository;
import ems_backend.repository.EmployeeRepository;
import lombok.AllArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@AllArgsConstructor
public class EmployeeServiceImpl implements EmployeeService{
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @Override
    @Transactional
    public EmployeeDto updateEmployee(Long employeeId, EmployeeDto updateEmployee) {
        if (updateEmployee == null) {
            throw new IllegalArgumentException("Employee payload is required.");
        }
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with id: " + employeeId));
        String firstName = requireNonBlank(updateEmployee.getFirstName(), "First name is required.");
        String lastName = requireNonBlank(updateEmployee.getLastName(), "Last name is required.");
        String email = requireNonBlank(updateEmployee.getEmail(), "Email is required.");

        if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(email, employeeId)) {
            throw new ConflictException("An employee with this email already exists.");
        }
        employee.setFirstName(firstName);
        employee.setLastName(lastName);
        employee.setEmail(email);
        employee.setDepartment(resolveDepartment(updateEmployee.getDepartmentId()));
        Employee updatedEmployee = employeeRepository.save(employee);
        return EmployeeMapper.mapToEmployeeDto(updatedEmployee);
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeDto getEmployeeById(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with id: " + employeeId));
        return EmployeeMapper.mapToEmployeeDto(employee);
    }

    private static final List<Integer> ALLOWED_PAGE_SIZES = List.of(5, 10, 20);
    private static final int DEFAULT_PAGE_SIZE = 5;
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("id", "firstName", "lastName", "email");

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EmployeeDto> getEmployees(String search, Pageable pageable) {
        int page = Math.max(pageable.getPageNumber(), 0);
        int requestedSize = pageable.getPageSize();
        int size = ALLOWED_PAGE_SIZES.contains(requestedSize) ? requestedSize : DEFAULT_PAGE_SIZE;
        Sort sort = pageable.getSort().isSorted() ? pageable.getSort() : Sort.by("id").ascending();
        for (Sort.Order order : sort) {
            if (!ALLOWED_SORT_FIELDS.contains(order.getProperty())) {
                throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
            }
        }
        Pageable effectivePageable = PageRequest.of(page, size, sort);

        Page<Employee> employeePage = (search == null || search.isBlank())
                ? employeeRepository.findAll(effectivePageable)
                : employeeRepository.searchEmployees(search.trim(), effectivePageable);

        return PagedResponse.from(employeePage.map(EmployeeMapper::mapToEmployeeDto));
    }

    @Override
    @Transactional
    public EmployeeDto createEmployee(EmployeeDto employeeDto) {
        if (employeeDto == null) {
            throw new IllegalArgumentException("Employee payload is required.");
        }
        String firstName = requireNonBlank(employeeDto.getFirstName(), "First name is required.");
        String lastName = requireNonBlank(employeeDto.getLastName(), "Last name is required.");
        String email = requireNonBlank(employeeDto.getEmail(), "Email is required.");

        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An employee with this email already exists.");
        }
        Employee employee = EmployeeMapper.mapToEmployee(employeeDto);
        employee.setId(null);
        employee.setFirstName(firstName);
        employee.setLastName(lastName);
        employee.setEmail(email);
        employee.setDepartment(resolveDepartment(employeeDto.getDepartmentId()));
        Employee createEmployee = employeeRepository.save(employee);
        return EmployeeMapper.mapToEmployeeDto(createEmployee);
    }

    private Department resolveDepartment(Long departmentId) {
        if (departmentId == null) {
            return null;
        }
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department does not exist with id: " + departmentId));
    }

    @Override
    @Transactional
    public void deleteEmployee(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with id: " + employeeId));

        employeeRepository.delete(employee);
    }

    private String requireNonBlank(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(message);
        }
        return value.trim();
    }

}
