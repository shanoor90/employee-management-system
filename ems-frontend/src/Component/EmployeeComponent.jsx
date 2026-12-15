import { useEffect, useState } from 'react'
import { createEmployee, getEmployeeById, updateEmployee } from '../Services/EmployeeService'
import { listDepartments } from '../Services/DepartmentService'
import { getApiErrorMessage } from '../Services/apiError'
import { useNavigate, useParams } from 'react-router-dom'

const INITIAL_ERRORS = {
  firstName: '',
  lastName: '',
  email: ''
}

const EmployeeForm = ({ id }) => {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [departments, setDepartments] = useState([])
  const [isLoading, setIsLoading] = useState(Boolean(id))
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [errors, setErrors] = useState(INITIAL_ERRORS)
  const [submitError, setSubmitError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    listDepartments()
      .then(({ data }) => {
        if (active) {
          setDepartments(data ?? [])
        }
      })
      .catch((error) => {
        console.error('Failed to load departments:', error)
        if (active) {
          setLoadError((prev) => prev || getApiErrorMessage(error, 'Unable to load departments.'))
        }
      })

    if (!id) {
      return () => {
        active = false
      }
    }

    getEmployeeById(id)
      .then(({ data }) => {
        if (!active) {
          return
        }
        setFirstName(data.firstName ?? '')
        setLastName(data.lastName ?? '')
        setEmail(data.email ?? '')
        setDepartmentId(data.departmentId ? String(data.departmentId) : '')
      })
      .catch((error) => {
        console.error('Failed to load employee:', error)
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load this employee.'))
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [id])

  async function saveEmployee(e) {
    e.preventDefault()
    if (!validateForm()) {
      return
    }

    const employee = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      departmentId: departmentId ? Number(departmentId) : null
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      if (id) {
        await updateEmployee(id, employee)
      } else {
        await createEmployee(employee)
      }
      navigate('/employees')
    } catch (error) {
      console.error(`Failed to ${id ? 'update' : 'create'} employee:`, error)
      setSubmitError(
        getApiErrorMessage(error, `Unable to ${id ? 'update' : 'save'} employee.`)
      )
    } finally {
      setSubmitting(false)
    }
  }

  function validateForm() {
    let valid = true
    const errorsCopy = { ...INITIAL_ERRORS }

    if (!firstName.trim()) {
      errorsCopy.firstName = 'First Name is required'
      valid = false
    }
    if (!lastName.trim()) {
      errorsCopy.lastName = 'Last Name is required'
      valid = false
    }
    if (!email.trim()) {
      errorsCopy.email = 'Email is required'
      valid = false
    }

    setErrors(errorsCopy)
    return valid
  }

  const formDisabled = isLoading || Boolean(loadError) || submitting

  return (
    <div className='container'>
      <br /><br />
      <div className='row'>
        <div className='card col-md-6 offset-md-3'>
          <h2 className='text-center'>{id ? 'Update Employee' : 'Add Employee'}</h2>
          <div className='card-body'>
            {loadError && <div className='alert alert-danger' role='alert'>{loadError}</div>}
            {isLoading && <div role='status'>Loading employee...</div>}
            <form onSubmit={saveEmployee}>
              {submitError && <div className='alert alert-danger' role='alert'>{submitError}</div>}
              <div className='form-group mb-2'>
                <label htmlFor='empFirstName' className='form-label'>First Name :</label>
                <input
                  id='empFirstName'
                  type='text'
                  placeholder='Enter Employee First Name'
                  name='firstName'
                  className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={formDisabled}
                />
                {errors.firstName && <div className='invalid-feedback'>{errors.firstName}</div>}
              </div>
              <div className='form-group mb-2'>
                <label htmlFor='empLastName' className='form-label'>Last Name :</label>
                <input
                  id='empLastName'
                  type='text'
                  placeholder='Enter Employee Last Name'
                  name='lastName'
                  className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={formDisabled}
                />
                {errors.lastName && <div className='invalid-feedback'>{errors.lastName}</div>}
              </div>
              <div className='form-group mb-2'>
                <label htmlFor='empEmail' className='form-label'>Email :</label>
                <input
                  id='empEmail'
                  type='email'
                  placeholder='Enter Employee Email'
                  name='email'
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={formDisabled}
                />
                {errors.email && <div className='invalid-feedback'>{errors.email}</div>}
              </div>
              <div className='form-group mb-3'>
                <label htmlFor='empDepartment' className='form-label'>Department :</label>
                <select
                  id='empDepartment'
                  name='departmentId'
                  className='form-select'
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  disabled={formDisabled}
                >
                  <option value=''>-- Unassigned --</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className='d-flex gap-2'>
                <button type='submit' className='btn btn-success' disabled={formDisabled}>
                  {submitting ? 'Saving...' : 'Submit'}
                </button>
                <button type='button' className='btn btn-secondary' onClick={() => navigate('/employees')}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

const EmployeeComponent = () => {
  const { id } = useParams()
  return <EmployeeForm key={id || 'new'} id={id} />
}

export default EmployeeComponent
