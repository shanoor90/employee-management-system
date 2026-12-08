package ems_backend.service;

import ems_backend.dto.DepartmentDto;
import ems_backend.dto.EmployeeDto;
import ems_backend.entity.Department;
import ems_backend.entity.Employee;
import ems_backend.exception.ConflictException;
import ems_backend.repository.DepartmentRepository;
import ems_backend.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DepartmentServiceImplTest {

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private DepartmentServiceImpl departmentService;

    @Test
    void createDepartment_trimsNameAndSaves() {
        DepartmentDto request = new DepartmentDto(null, "  Engineering  ", "  Core product team  ", 0L);
        Department saved = new Department(1L, "Engineering", "Core product team");

        when(departmentRepository.existsByNameIgnoreCase("Engineering")).thenReturn(false);
        when(departmentRepository.save(any(Department.class))).thenReturn(saved);

        DepartmentDto result = departmentService.createDepartment(request);

        assertEquals(1L, result.getId());
        assertEquals("Engineering", result.getName());
        assertEquals("Core product team", result.getDescription());
        assertEquals(0L, result.getEmployeeCount());
    }

    @Test
    void deleteDepartment_throwsConflictWhenEmployeesAreAssigned() {
        Department hr = new Department(2L, "HR", "Human Resources");
        when(departmentRepository.findById(2L)).thenReturn(Optional.of(hr));
        when(employeeRepository.countByDepartmentId(2L)).thenReturn(3L);

        ConflictException ex = assertThrows(
                ConflictException.class,
                () -> departmentService.deleteDepartment(2L)
        );

        assertEquals("Cannot delete department 'HR' because it has 3 assigned employee(s).", ex.getMessage());
        verify(departmentRepository, never()).deleteById(any());
    }

    @Test
    void deleteDepartment_deletesWhenNoEmployeesAssigned() {
        Department finance = new Department(4L, "Finance", "Accounting");
        when(departmentRepository.findById(4L)).thenReturn(Optional.of(finance));
        when(employeeRepository.countByDepartmentId(4L)).thenReturn(0L);

        departmentService.deleteDepartment(4L);

        verify(departmentRepository).deleteById(4L);
    }

    @Test
    void getEmployeesByDepartment_returnsMappedEmployees() {
        Department engineering = new Department(1L, "Engineering", "Software");
        Employee emp = new Employee(5L, "Suthakaran", "Shanursan", "shanoorzan111@gmail.com", engineering);

        when(departmentRepository.findById(1L)).thenReturn(Optional.of(engineering));
        when(employeeRepository.findByDepartmentIdOrderByIdAsc(1L)).thenReturn(List.of(emp));

        List<EmployeeDto> result = departmentService.getEmployeesByDepartment(1L);

        assertEquals(1, result.size());
        assertEquals("Engineering", result.get(0).getDepartmentName());
        assertEquals(1L, result.get(0).getDepartmentId());
    }
}
