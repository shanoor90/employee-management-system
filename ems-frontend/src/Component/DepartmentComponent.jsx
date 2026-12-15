import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createDepartment, getDepartmentById, updateDepartment } from '../Services/DepartmentService'
import { getApiErrorMessage } from '../Services/apiError'

const DepartmentForm = ({ id }) => {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [isLoading, setIsLoading] = useState(Boolean(id))
    const [submitting, setSubmitting] = useState(false)
    const [loadError, setLoadError] = useState('')
    const [nameError, setNameError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        if (!id) {
            return
        }

        let active = true
        getDepartmentById(id)
            .then(({ data }) => {
                if (!active) {
                    return
                }
                setName(data.name ?? '')
                setDescription(data.description ?? '')
            })
            .catch((error) => {
                console.error('Failed to load department:', error)
                if (active) {
                    setLoadError(getApiErrorMessage(error, 'Unable to load this department.'))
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

    async function saveDepartment(e) {
        e.preventDefault()
        if (!name.trim()) {
            setNameError('Department Name is required')
            return
        }
        setNameError('')
        setSubmitError('')
        setSubmitting(true)

        const payload = { name: name.trim(), description: description.trim() }
        try {
            if (id) {
                await updateDepartment(id, payload)
                navigate('/departments', {
                    state: { successMessage: `Department "${payload.name}" updated successfully.` }
                })
            } else {
                await createDepartment(payload)
                navigate('/departments', {
                    state: { successMessage: `Department "${payload.name}" created successfully.` }
                })
            }
        } catch (error) {
            console.error(`Failed to ${id ? 'update' : 'create'} department:`, error)
            setSubmitError(
                getApiErrorMessage(error, `Unable to ${id ? 'update' : 'save'} department.`)
            )
        } finally {
            setSubmitting(false)
        }
    }

    const formDisabled = isLoading || Boolean(loadError) || submitting

    return (
        <div className='container mt-4 mb-5'>
            <div className='row'>
                <div className='card col-md-6 offset-md-3'>
                    <h2 className='text-center mt-3'>{id ? 'Update Department' : 'Add Department'}</h2>
                    <div className='card-body'>
                        {loadError && (
                            <div className='alert alert-danger' role='alert'>
                                {loadError}
                            </div>
                        )}
                        {isLoading && <div role='status'>Loading department...</div>}
                        <form onSubmit={saveDepartment}>
                            {submitError && (
                                <div className='alert alert-danger' role='alert'>
                                    {submitError}
                                </div>
                            )}
                            <div className='form-group mb-2'>
                                <label htmlFor='deptName' className='form-label'>Department Name :</label>
                                <input
                                    id='deptName'
                                    type='text'
                                    placeholder='Enter Department Name'
                                    name='name'
                                    className={`form-control ${nameError ? 'is-invalid' : ''}`}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={formDisabled}
                                />
                                {nameError && <div className='invalid-feedback'>{nameError}</div>}
                            </div>
                            <div className='form-group mb-3'>
                                <label htmlFor='deptDescription' className='form-label'>Description :</label>
                                <textarea
                                    id='deptDescription'
                                    placeholder='Enter Department Description'
                                    name='description'
                                    rows={3}
                                    className='form-control'
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={formDisabled}
                                />
                            </div>
                            <div className='d-flex gap-2'>
                                <button
                                    type='submit'
                                    className='btn btn-success'
                                    disabled={formDisabled}
                                >
                                    {submitting ? 'Saving...' : 'Submit'}
                                </button>
                                <button
                                    type='button'
                                    className='btn btn-secondary'
                                    onClick={() => navigate('/departments')}
                                >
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

const DepartmentComponent = () => {
    const { id } = useParams()
    return <DepartmentForm key={id || 'new'} id={id} />
}

export default DepartmentComponent
