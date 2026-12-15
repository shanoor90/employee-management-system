import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/authContextInstance";
import { registerUser } from "../Services/AuthService";
import { getApiErrorMessage } from "../Services/apiError";

const RegisterComponent = () => {
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();
    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (isAuthenticated) {
        return <Navigate to='/dashboard' replace />;
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (!fullName.trim() || !username.trim() || !email.trim() || !password.trim()) {
            setErrorMessage("All fields are required.");
            return;
        }
        if (password.trim().length < 6) {
            setErrorMessage("Password must be at least 6 characters.");
            return;
        }

        setSubmitting(true);
        setErrorMessage("");
        registerUser({
            fullName: fullName.trim(),
            username: username.trim(),
            email: email.trim(),
            password,
        })
            .then((response) => {
                login(response.data);
                navigate("/dashboard", { replace: true });
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, "Unable to register."));
            })
            .finally(() => {
                setSubmitting(false);
            });
    }

    return (
        <div className='container mt-5 mb-5'>
            <div className='row justify-content-center'>
                <div className='col-md-5'>
                    <div className='card shadow-sm'>
                        <div className='card-header bg-dark text-white text-center'>
                            <h4 className='mb-0'>Register Employee Account</h4>
                        </div>
                        <div className='card-body p-4'>
                            {errorMessage && (
                                <div className='alert alert-danger' role='alert'>
                                    {errorMessage}
                                </div>
                            )}
                            <form onSubmit={handleSubmit}>
                                <div className='mb-3'>
                                    <label htmlFor='regFullName' className='form-label'>
                                        Full Name
                                    </label>
                                    <input
                                        id='regFullName'
                                        type='text'
                                        className='form-control'
                                        placeholder='Enter full name'
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                </div>
                                <div className='mb-3'>
                                    <label htmlFor='regUsername' className='form-label'>
                                        Username
                                    </label>
                                    <input
                                        id='regUsername'
                                        type='text'
                                        className='form-control'
                                        placeholder='Choose a username'
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        autoComplete='username'
                                    />
                                </div>
                                <div className='mb-3'>
                                    <label htmlFor='regEmail' className='form-label'>
                                        Email
                                    </label>
                                    <input
                                        id='regEmail'
                                        type='email'
                                        className='form-control'
                                        placeholder='Enter email address'
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                                <div className='mb-3'>
                                    <label htmlFor='regPassword' className='form-label'>
                                        Password (min 6 characters)
                                    </label>
                                    <input
                                        id='regPassword'
                                        type='password'
                                        className='form-control'
                                        placeholder='Create a password'
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete='new-password'
                                    />
                                </div>
                                <button
                                    type='submit'
                                    className='btn btn-success w-100'
                                    disabled={submitting}
                                >
                                    {submitting ? "Creating account..." : "Register"}
                                </button>
                            </form>
                            <div className='text-center mt-3'>
                                <span className='text-muted'>Already have an account? </span>
                                <Link to='/login'>Sign in</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterComponent;
