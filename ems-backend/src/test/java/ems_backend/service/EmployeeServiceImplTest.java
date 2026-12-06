package ems_backend.service;

import ems_backend.dto.EmployeeDto;
import ems_backend.dto.PagedResponse;
import ems_backend.entity.Employee;
import ems_backend.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceImplTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeServiceImpl employeeService;

    @Test
    void getEmployees_trimsKeywordAndReturnsPagedSearchResults() {
        Employee match = new Employee(1L, "Suthakaran", "Shanursan", "shanoorzan111@gmail.com");
        Pageable expectedPageable = PageRequest.of(0, 10, Sort.by("id").ascending());
        Page<Employee> pageResult = new PageImpl<>(List.of(match), expectedPageable, 1);

        when(employeeRepository.searchEmployees("shan", expectedPageable)).thenReturn(pageResult);

        PagedResponse<EmployeeDto> result = employeeService.getEmployees("  shan  ", PageRequest.of(0, 10));

        assertEquals(1, result.getContent().size());
        assertEquals("Suthakaran", result.getContent().get(0).getFirstName());
        assertEquals(0, result.getPage());
        assertEquals(10, result.getSize());
        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getTotalPages());
        assertTrue(result.isFirst());
        assertTrue(result.isLast());
        verify(employeeRepository).searchEmployees("shan", expectedPageable);
        verifyNoMoreInteractions(employeeRepository);
    }

    @Test
    void getEmployees_fallsBackToFindAllAndDefaultSizeForInvalidSize() {
        Employee emp1 = new Employee(1L, "A", "One", "a@example.com");
        Employee emp2 = new Employee(2L, "B", "Two", "b@example.com");
        Pageable expectedPageable = PageRequest.of(0, 5, Sort.by("id").ascending());
        Page<Employee> pageResult = new PageImpl<>(List.of(emp1, emp2), expectedPageable, 7);

        when(employeeRepository.findAll(expectedPageable)).thenReturn(pageResult);

        PagedResponse<EmployeeDto> result = employeeService.getEmployees("   ", PageRequest.of(0, 999));

        assertEquals(2, result.getContent().size());
        assertEquals(5, result.getSize());
        assertEquals(7, result.getTotalElements());
        assertEquals(2, result.getTotalPages());
        assertTrue(result.isFirst());
        assertFalse(result.isLast());
        verify(employeeRepository).findAll(expectedPageable);
        verifyNoMoreInteractions(employeeRepository);
    }
}
