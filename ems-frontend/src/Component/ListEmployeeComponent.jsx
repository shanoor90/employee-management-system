import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deleteEmployee, listEmployees } from '../Services/EmployeeService'
import { getApiErrorMessage } from '../Services/apiError'
import { useAuth } from '../Context/authContextInstance'

const PAGE_SIZE_OPTIONS = [5, 10, 20]

const ListEmployeeComponent = () => {
    const { canManageEmployees } = useAuth()
    const [employees, setEmployees] = useState([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [appliedSearch, setAppliedSearch] = useState('')
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(5)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)
    const [isFirst, setIsFirst] = useState(true)
    const [isLast, setIsLast] = useState(true)
    const navigate = useNavigate()

    function applyPageResponse(data) {
        setEmployees(data.content ?? [])
        setPage(data.page ?? 0)
        setSize(data.size ?? 5)
        setTotalPages(data.totalPages ?? 0)
        setTotalElements(data.totalElements ?? 0)
        setIsFirst(Boolean(data.first))
        setIsLast(Boolean(data.last))
    }

    function getAllEmployees(targetPage = page, targetSize = size, targetSearch = appliedSearch) {
        listEmployees({ page: targetPage, size: targetSize, search: targetSearch })
            .then((response) => {
                setErrorMessage('')
                applyPageResponse(response.data)
            })
            .catch((error) => {
                console.error(error)
                setErrorMessage(getApiErrorMessage(error, 'Unable to load employees.'))
            })
            .finally(() => {
                setLoading(false)
            })
    }

    useEffect(() => {
        let active = true
        listEmployees({ page: 0, size: 5, search: '' })
            .then((response) => {
                if (active) {
                    applyPageResponse(response.data)
                }
            })
            .catch((error) => {
                console.error(error)
                if (active) {
                    setErrorMessage(getApiErrorMessage(error, 'Unable to load employees.'))
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false)
                }
            })
        return () => {
            active = false
        }
    }, [])

    function handleSearch(e) {
        e.preventDefault()
        const trimmed = searchTerm.trim()
        setAppliedSearch(trimmed)
        getAllEmployees(0, size, trimmed)
    }

    function handleSearchChange(e) {
        const value = e.target.value
        setSearchTerm(value)
        if (!value.trim() && appliedSearch !== '') {
            setAppliedSearch('')
            getAllEmployees(0, size, '')
        }
    }

    function clearSearch() {
        setSearchTerm('')
        setAppliedSearch('')
        getAllEmployees(0, size, '')
    }

    function handlePageSizeChange(e) {
        const newSize = Number(e.target.value)
        getAllEmployees(0, newSize, appliedSearch)
    }

    function goToPage(targetPage) {
        if (targetPage < 0 || targetPage >= totalPages || targetPage === page) {
            return
        }
        getAllEmployees(targetPage, size, appliedSearch)
    }

    function addNewEmployee() {
        navigate('/add-employee')
    }

    function updateEmployee(id) {
        navigate(`/update-employee/${id}`)
    }

    function removeEmployee(employee) {
        if (!window.confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
            return
        }
        deleteEmployee(employee.id)
            .then(() => {
                setErrorMessage('')
                const nextPage = employees.length === 1 && page > 0 ? page - 1 : page
                getAllEmployees(nextPage, size, appliedSearch)
            })
            .catch((error) => {
                console.error(error)
                setErrorMessage(getApiErrorMessage(error, 'Unable to delete employee.'))
            })
    }

    const startItem = totalElements === 0 ? 0 : page * size + 1
    const endItem = Math.min((page + 1) * size, totalElements)

    return (
        <div className='container mt-3'>
            <h2 className='text-center mb-3'>List of Employees</h2>
            {errorMessage && (
                <div className='alert alert-danger' role='alert'>
                    {errorMessage}
                </div>
            )}
            <div className='d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap'>
                <div>
                    {canManageEmployees && (
                        <button className='btn btn-primary' onClick={addNewEmployee}>
                            Add Employee
                        </button>
                    )}
                </div>
                <div className='d-flex align-items-center gap-2 flex-wrap'>
                    <div className='d-flex align-items-center gap-2'>
                        <label htmlFor='pageSizeSelect' className='form-label mb-0 text-nowrap'>
                            Per page:
                        </label>
                        <select
                            id='pageSizeSelect'
                            className='form-select form-select-sm'
                            style={{ width: 'auto' }}
                            value={size}
                            onChange={handlePageSizeChange}
                        >
                            {PAGE_SIZE_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>
                    <form className='d-flex gap-2' onSubmit={handleSearch}>
                        <input
                            type='search'
                            className='form-control'
                            placeholder='Search by name or email...'
                            aria-label='Search employees'
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />
                        <button type='submit' className='btn btn-outline-primary'>
                            Search
                        </button>
                        {searchTerm && (
                            <button type='button' className='btn btn-outline-secondary' onClick={clearSearch}>
                                Clear
                            </button>
                        )}
                    </form>
                </div>
            </div>

            <table className='table table-striped table-bordered'>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Employee First Name</th>
                        <th>Employee Last Name</th>
                        <th>Employee Email</th>
                        <th>Department</th>
                        {canManageEmployees && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={canManageEmployees ? 6 : 5} className='text-center text-muted'>
                                Loading employees...
                            </td>
                        </tr>
                    ) : employees.length === 0 ? (
                        <tr>
                            <td colSpan={canManageEmployees ? 6 : 5} className='text-center text-muted'>
                                No employees found.
                            </td>
                        </tr>
                    ) : (
                        employees.map((employee, index) => (
                            <tr key={employee.id}>
                                <td>{page * size + index + 1}</td>
                                <td>{employee.firstName}</td>
                                <td>{employee.lastName}</td>
                                <td>{employee.email}</td>
                                <td>{employee.departmentName || 'Unassigned'}</td>
                                {canManageEmployees && (
                                    <td>
                                        <button className='btn btn-info' onClick={() => updateEmployee(employee.id)}>
                                            Update
                                        </button>
                                        <button
                                            className='btn btn-danger'
                                            onClick={() => removeEmployee(employee)}
                                            style={{ marginLeft: '10px' }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            <div className='d-flex justify-content-between align-items-center flex-wrap gap-2 mt-2 mb-5'>
                <span className='text-muted'>
                    Showing {startItem}–{endItem} of {totalElements} employees
                </span>
                {totalPages > 0 && (
                    <nav aria-label='Employee pagination'>
                        <ul className='pagination mb-0'>
                            <li className={`page-item ${isFirst ? 'disabled' : ''}`}>
                                <button
                                    type='button'
                                    className='page-link'
                                    onClick={() => goToPage(page - 1)}
                                    disabled={isFirst}
                                >
                                    Previous
                                </button>
                            </li>
                            {Array.from({ length: totalPages }, (_, index) => (
                                <li key={index} className={`page-item ${index === page ? 'active' : ''}`}>
                                    <button
                                        type='button'
                                        className='page-link'
                                        onClick={() => goToPage(index)}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}
                            <li className={`page-item ${isLast ? 'disabled' : ''}`}>
                                <button
                                    type='button'
                                    className='page-link'
                                    onClick={() => goToPage(page + 1)}
                                    disabled={isLast}
                                >
                                    Next
                                </button>
                            </li>
                        </ul>
                    </nav>
                )}
            </div>
        </div>
    )
}

export default ListEmployeeComponent
