
import {useEffect,useState} from 'react'

import { deleteEmployee, listEmployees } from '../Services/EmployeeService'
import{useNavigate} from 'react-router-dom'
const ListEmployeeComponent = () => {


 const[employees,setEmployees] = useState([])
 const[searchTerm,setSearchTerm] = useState('')
 const navigator=useNavigate();
 useEffect(() => {
    listEmployees('').then((response) => {
        setEmployees(response.data)
    }).catch(error => {
        console.error(error);
    })
  }, []);
  function getAllEmployees(query = searchTerm){
     listEmployees(query).then((response) => {
        setEmployees(response.data)
    }).catch(error => {
        console.error(error);
    })
}

  function handleSearch(e){
    e.preventDefault();
    getAllEmployees(searchTerm);
  }

  function handleSearchChange(e){
    const value = e.target.value;
    setSearchTerm(value);
    if (!value.trim()) {
      getAllEmployees('');
    }
  }

  function clearSearch(){
    setSearchTerm('');
    getAllEmployees('');
  }

  function addNewEmployee(){
    navigator('/add-employee')}
    function updateEmployee(id){
        navigator(`/update-employee/${id}`)
    }
    function removeEmployee(employee){
        if (!window.confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
            return;
        }
        deleteEmployee(employee.id).then(() => {
        getAllEmployees();
        }).catch(error => {
            console.error(error);
        })
    }

  return (
    <div className='container mt-3'>
        <h2 className='text-center mb-3'>List of Employees</h2>
        <div className='d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap'>
            <button className='btn btn-primary' onClick={addNewEmployee}>Add Employee</button>
            <form className='d-flex gap-2' onSubmit={handleSearch}>
                <input
                    type='search'
                    className='form-control'
                    placeholder='Search by name or email...'
                    aria-label='Search employees'
                    value={searchTerm}
                    onChange={handleSearchChange}
                />
                <button type='submit' className='btn btn-outline-primary'>Search</button>
                {searchTerm && (
                    <button type='button' className='btn btn-outline-secondary' onClick={clearSearch}>Clear</button>
                )}
            </form>
        </div>
        <table className='table table-striped table-bordered'>
            <thead>
                <tr>
                    <th>Employee Id</th>    
                    <th>Employee First Name</th>
                    <th>Employee Last Name</th>
                    <th>Employee Email  </th>
                    <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                        {employees.length === 0 ? (
                            <tr>
                                <td colSpan={5} className='text-center text-muted'>No employees found.</td>
                            </tr>
                        ) : (
                           employees.map(employee =>
                            <tr key={employee.id}>
                                <td>{employee.id}</td>
                                <td>{employee.firstName}</td>
                                <td>{employee.lastName}</td>
                                <td>{employee.email}</td>
                                <td>
                                    <button className='btn btn-info' onClick={() =>updateEmployee(employee.id)}>Update</button>
                                    <button className='btn btn-danger' onClick={() => removeEmployee(employee)} style={{marginLeft: '10px'}}>Delete</button>
                                </td>
                            </tr>
                           )
                        )}
                    </tbody>
                </table>
    </div>
  )
}

export default ListEmployeeComponent