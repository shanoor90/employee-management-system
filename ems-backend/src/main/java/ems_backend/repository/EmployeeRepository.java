package ems_backend.repository;
import ems_backend.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    @Override
    @EntityGraph(attributePaths = "department")
    Page<Employee> findAll(Pageable pageable);

    @Override
    @EntityGraph(attributePaths = "department")
    Optional<Employee> findById(Long id);

    @EntityGraph(attributePaths = "department")
    @Query("SELECT e FROM Employee e WHERE " +
            "LOWER(e.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(e.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(e.email) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Employee> searchEmployees(@Param("keyword") String keyword, Pageable pageable);

    @EntityGraph(attributePaths = "department")
    List<Employee> findByDepartmentIdOrderByIdAsc(Long departmentId);

    long countByDepartmentId(Long departmentId);

    long countByDepartmentIsNull();

    @Query("SELECT e.email FROM Employee e WHERE e.email IS NOT NULL")
    List<String> findAllEmails();

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
}
