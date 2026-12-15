import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../Context/authContextInstance";
import { createUser, deleteUser, listUsers, updateUserRole } from "../Services/UserService";
import { getApiErrorMessage } from "../Services/apiError";

const ROLE_OPTIONS = ["ADMIN", "HR_MANAGER", "EMPLOYEE"];

const UserManagementComponent = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("EMPLOYEE");
    const [creating, setCreating] = useState(false);
    const [busyUserId, setBusyUserId] = useState(null);

    const loadUsers = useCallback(() => {
        return listUsers()
            .then((response) => {
                setErrorMessage("");
                setUsers(response.data ?? []);
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, "Unable to load users."));
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    function handleCreateUser(e) {
        e.preventDefault();
        if (!fullName.trim() || !username.trim() || !email.trim() || !password.trim()) {
            setErrorMessage("All user fields are required.");
            return;
        }
        if (password.trim().length < 6) {
            setErrorMessage("Password must be at least 6 characters.");
            return;
        }

        setCreating(true);
        setErrorMessage("");
        setSuccessMessage("");
        createUser({
            fullName: fullName.trim(),
            username: username.trim(),
            email: email.trim(),
            password,
            role,
        })
            .then(() => {
                setFullName("");
                setUsername("");
                setEmail("");
                setPassword("");
                setRole("EMPLOYEE");
                setSuccessMessage("User created successfully.");
                loadUsers();
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, "Unable to create user."));
            })
            .finally(() => {
                setCreating(false);
            });
    }

    function handleRoleChange(targetUser, newRole) {
        if (targetUser.role === newRole) {
            return;
        }
        setBusyUserId(targetUser.id);
        setErrorMessage("");
        setSuccessMessage("");
        updateUserRole(targetUser.id, newRole)
            .then(() => {
                setSuccessMessage(`Updated role for "${targetUser.username}" to ${newRole}.`);
                loadUsers();
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, "Unable to update user role."));
            })
            .finally(() => {
                setBusyUserId(null);
            });
    }

    function handleDeleteUser(targetUser) {
        if (!window.confirm(`Delete user "${targetUser.username}"?`)) {
            return;
        }
        setBusyUserId(targetUser.id);
        setErrorMessage("");
        setSuccessMessage("");
        deleteUser(targetUser.id)
            .then(() => {
                setSuccessMessage(`User "${targetUser.username}" deleted successfully.`);
                loadUsers();
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, "Unable to delete user."));
            })
            .finally(() => {
                setBusyUserId(null);
            });
    }

    return (
        <div className='container mt-4 mb-5'>
            <h2 className='mb-3'>User & Role Management</h2>

            {successMessage && (
                <div className='alert alert-success alert-dismissible fade show' role='alert'>
                    {successMessage}
                    <button
                        type='button'
                        className='btn-close'
                        aria-label='Close'
                        onClick={() => setSuccessMessage("")}
                    />
                </div>
            )}

            {errorMessage && (
                <div className='alert alert-danger' role='alert'>
                    {errorMessage}
                </div>
            )}

            <div className='card shadow-sm mb-4'>
                <div className='card-header bg-white fw-semibold'>Add New User</div>
                <div className='card-body'>
                    <form className='row g-3' onSubmit={handleCreateUser}>
                        <div className='col-md-3'>
                            <label htmlFor='newFullName' className='form-label'>Full Name</label>
                            <input
                                id='newFullName'
                                type='text'
                                className='form-control'
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder='Full name'
                            />
                        </div>
                        <div className='col-md-2'>
                            <label htmlFor='newUsername' className='form-label'>Username</label>
                            <input
                                id='newUsername'
                                type='text'
                                className='form-control'
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder='Username'
                            />
                        </div>
                        <div className='col-md-3'>
                            <label htmlFor='newEmail' className='form-label'>Email</label>
                            <input
                                id='newEmail'
                                type='email'
                                className='form-control'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder='Email'
                            />
                        </div>
                        <div className='col-md-2'>
                            <label htmlFor='newPassword' className='form-label'>Password</label>
                            <input
                                id='newPassword'
                                type='password'
                                className='form-control'
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder='Min 6 chars'
                            />
                        </div>
                        <div className='col-md-2'>
                            <label htmlFor='newRole' className='form-label'>Role</label>
                            <select
                                id='newRole'
                                className='form-select'
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                {ROLE_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className='col-12'>
                            <button type='submit' className='btn btn-primary' disabled={creating}>
                                {creating ? "Creating..." : "Create User"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {loading ? (
                <div className='text-center py-4'>Loading users...</div>
            ) : (
                <table className='table table-striped table-bordered align-middle'>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Username</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={6} className='text-center text-muted'>
                                    No users found.
                                </td>
                            </tr>
                        ) : (
                            users.map((item, index) => {
                                const isSelf =
                                    currentUser?.username?.toLowerCase() === item.username?.toLowerCase();
                                return (
                                    <tr key={item.id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            {item.username}
                                            {isSelf && <span className='badge bg-secondary ms-2'>You</span>}
                                        </td>
                                        <td>{item.fullName}</td>
                                        <td>{item.email}</td>
                                        <td style={{ minWidth: "170px" }}>
                                            <select
                                                className='form-select form-select-sm'
                                                aria-label={`Role for ${item.username}`}
                                                value={item.role}
                                                disabled={isSelf || busyUserId === item.id}
                                                onChange={(e) => handleRoleChange(item, e.target.value)}
                                            >
                                                {ROLE_OPTIONS.map((opt) => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <button
                                                type='button'
                                                className='btn btn-danger btn-sm'
                                                disabled={isSelf || busyUserId === item.id}
                                                onClick={() => handleDeleteUser(item)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default UserManagementComponent;
