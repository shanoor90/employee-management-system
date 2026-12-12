import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/authContextInstance";
import { loginUser } from "../Services/AuthService";
import { getApiErrorMessage } from "../Services/apiError";

const DEMO_ACCOUNTS = [
    { label: "Admin", username: "admin", password: "admin123", badge: "bg-danger" },
    { label: "HR Manager", username: "hrmanager", password: "hr1234", badge: "bg-warning text-dark" },
    { label: "Employee", username: "employee", password: "emp123", badge: "bg-info text-dark" },
];

const LoginComponent = () => {
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (isAuthenticated) {
        return <Navigate to='/dashboard' replace />;
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (!username.trim() || !password.trim()) {
            setErrorMessage("Username and password are required.");
            return;
        }

        setSubmitting(true);
        setErrorMessage("");
        loginUser({ username: username.trim(), password })
            .then((response) => {
                login(response.data);
                navigate("/dashboard", { replace: true });
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, "Unable to sign in."));
            })
            .finally(() => {
                setSubmitting(false);
            });
    }

    function fillDemoAccount(account) {
        setUsername(account.username);
        setPassword(account.password);
        setErrorMessage("");
    }

    return (
        <div className='container mt-5 mb-5'>
            <div className='row justify-content-center'>
                <div className='col-md-5'>
                    <div className='card shadow-sm'>
                        <div className='card-header bg-dark text-white text-center'>
                            <h4 className='mb-0'>Sign In</h4>
                        </div>
                        <div className='card-body p-4'>
                            {errorMessage && (
                                <div className='alert alert-danger' role='alert'>
                                    {errorMessage}
                                </div>
                            )}
                            <form onSubmit={handleSubmit}>
                                <div className='mb-3'>
                                    <label htmlFor='loginUsername' className='form-label'>
                                        Username
                                    </label>
                                    <input
                                        id='loginUsername'
                                        type='text'
                                        className='form-control'
                                        placeholder='Enter username'
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        autoComplete='username'
                                    />
                                </div>
                                <div className='mb-3'>
                                    <label htmlFor='loginPassword' className='form-label'>
                                        Password
                                    </label>
                                    <input
                                        id='loginPassword'
                                        type='password'
                                        className='form-control'
                                        placeholder='Enter password'
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete='current-password'
                                    />
                                </div>
                                <button
                                    type='submit'
                                    className='btn btn-primary w-100'
                                    disabled={submitting}
                                >
                                    {submitting ? "Signing in..." : "Login"}
                                </button>
                            </form>

                            <div className='text-center mt-3'>
                                <span className='text-muted'>New employee? </span>
                                <Link to='/register'>Create an account</Link>
                            </div>
                        </div>
                    </div>

                    <div className='card mt-3 shadow-sm'>
                        <div className='card-header bg-light fw-semibold small'>
                            Demo Accounts (Quick Fill)
                        </div>
                        <div className='card-body py-2'>
                            <div className='d-flex flex-column gap-2'>
                                {DEMO_ACCOUNTS.map((account) => (
                                    <div
                                        key={account.username}
                                        className='d-flex justify-content-between align-items-center small'
                                    >
                                        <div>
                                            <span className={`badge ${account.badge} me-2`}>
                                                {account.label}
                                            </span>
                                            <code>{account.username}</code> / <code>{account.password}</code>
                                        </div>
                                        <button
                                            type='button'
                                            className='btn btn-sm btn-outline-secondary'
                                            onClick={() => fillDemoAccount(account)}
                                        >
                                            Use
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginComponent;
