import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createDepartment, getDepartmentById, updateDepartment } from '../Services/DepartmentService'
import { getApiErrorMessage } from '../Services/apiError'

const DepartmentComponent = () => {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const { id } = useParams()
    const [isLoading, setIsLoading] = useState(Boolean(id))
    const [loadError, setLoadError] = useState('')
    const [nameError, setNameError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        if (!id) {
            return
        }

        getDepartmentById(id)
            .then(({ data }) => {
                setName(data.name ?? '')
                setDescription(data.description ?? '')
            })
            .catch((error) => {
                console.error('Failed to load department:', error)
                setLoadError('Unable to load this department. Please check the server and try again.')
            })
            .finally(() => setIsLoading(false))
    }, [id])

    async function saveDepartment(e) {
        e.preventDefault()
        if (!name.trim()) {
            setNameError('Department Name is required')
            return
        }
        setNameError('')
        setSubmitError('')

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
        }
    }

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
                                <label className='form-label'>Department Name :</label>
                                <input
                                    type='text'
                                    placeholder='Enter Department Name'
                                    name='name'
                                    className={`form-control ${nameError ? 'is-invalid' : ''}`}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={isLoading || Boolean(loadError)}
                                />
                                {nameError && <div className='invalid-feedback'>{nameError}</div>}
                            </div>
                            <div className='form-group mb-3'>
                                <label className='form-label'>Description :</label>
                                <textarea
                                    placeholder='Enter Department Description'
                                    name='description'
                                    rows={3}
                                    className='form-control'
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={isLoading || Boolean(loadError)}
                                />
                            </div>
                            <div className='d-flex gap-2'>
                                <button
                                    type='submit'
                                    className='btn btn-success'
                                    disabled={isLoading || Boolean(loadError)}
                                >
                                    Submit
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

export default DepartmentComponent
