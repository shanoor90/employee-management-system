package ems_backend.service;

import ems_backend.dto.EmployeeDto;
import ems_backend.entity.Employee;
import ems_backend.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
    void searchEmployees_trimsKeywordAndMapsMatches() {
        Employee match = new Employee(1L, "Suthakaran", "Shanursan", "shanoorzan111@gmail.com");
        when(employeeRepository.searchEmployees("shan")).thenReturn(List.of(match));

        List<EmployeeDto> result = employeeService.searchEmployees("  shan  ");

        assertEquals(1, result.size());
        assertEquals("Suthakaran", result.get(0).getFirstName());
        assertEquals("shanoorzan111@gmail.com", result.get(0).getEmail());
        verify(employeeRepository).searchEmployees("shan");
        verifyNoMoreInteractions(employeeRepository);
    }

    @Test
    void searchEmployees_fallsBackToFindAllWhenBlank() {
        Employee employee = new Employee(1L, "Suthakaran", "Shanursan", "shanoorzan111@gmail.com");
        when(employeeRepository.findAll()).thenReturn(List.of(employee));

        List<EmployeeDto> result = employeeService.searchEmployees("   ");

        assertEquals(1, result.size());
        verify(employeeRepository).findAll();
        verifyNoMoreInteractions(employeeRepository);
    }
}
