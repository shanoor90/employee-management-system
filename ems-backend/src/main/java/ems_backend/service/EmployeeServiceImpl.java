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

@Service
@AllArgsConstructor
public class EmployeeServiceImpl implements EmployeeService{
    private EmployeeRepository employeeRepository;
    private DepartmentRepository departmentRepository;

    @Override
    @Transactional
    public EmployeeDto updateEmployee(Long employeeId, EmployeeDto updateEmployee) {
        Employee employee = employeeRepository.findById(employeeId).orElseThrow(()-> new ResourceNotFoundException("Employee in not exists with given Id:"+employeeId));
        if (updateEmployee.getEmail() != null
                && employeeRepository.existsByEmailIgnoreCaseAndIdNot(updateEmployee.getEmail().trim(), employeeId)) {
            throw new ConflictException("An employee with this email already exists.");
        }
        employee.setFirstName(updateEmployee.getFirstName());
        employee.setLastName(updateEmployee.getLastName());
        employee.setEmail(updateEmployee.getEmail() != null ? updateEmployee.getEmail().trim() : null);
        employee.setDepartment(resolveDepartment(updateEmployee.getDepartmentId()));
        Employee updatedEmployee=employeeRepository.save(employee);
        return EmployeeMapper.mapToEmployeeDto(updatedEmployee);

    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeDto getEmployeeById(Long employeeId) {
        Employee employee=employeeRepository.findById(employeeId).orElseThrow(() -> new ResourceNotFoundException("Employee is not exists with given Id :"+ employeeId));
        return EmployeeMapper.mapToEmployeeDto(employee);


    }
    private static final List<Integer> ALLOWED_PAGE_SIZES = List.of(5, 10, 20);
    private static final int DEFAULT_PAGE_SIZE = 5;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EmployeeDto> getEmployees(String search, Pageable pageable) {
        int page = Math.max(pageable.getPageNumber(), 0);
        int requestedSize = pageable.getPageSize();
        int size = ALLOWED_PAGE_SIZES.contains(requestedSize) ? requestedSize : DEFAULT_PAGE_SIZE;
        Sort sort = pageable.getSort().isSorted() ? pageable.getSort() : Sort.by("id").ascending();
        Pageable effectivePageable = PageRequest.of(page, size, sort);

        Page<Employee> employeePage = (search == null || search.isBlank())
                ? employeeRepository.findAll(effectivePageable)
                : employeeRepository.searchEmployees(search.trim(), effectivePageable);

        return PagedResponse.from(employeePage.map(EmployeeMapper::mapToEmployeeDto));
    }

    @Override
    @Transactional
    public EmployeeDto createEmployee(EmployeeDto employeeDto){
        if (employeeDto.getEmail() != null
                && employeeRepository.existsByEmailIgnoreCase(employeeDto.getEmail().trim())) {
            throw new ConflictException("An employee with this email already exists.");
        }
        Employee employee = EmployeeMapper.mapToEmployee(employeeDto);
        if (employee.getEmail() != null) {
            employee.setEmail(employee.getEmail().trim());
        }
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
    public void deleteEmployee(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId).orElseThrow(()-> new ResourceNotFoundException("Employee in not exists with given Id:"+employeeId));

            employeeRepository.deleteById(employeeId);
    }

}
