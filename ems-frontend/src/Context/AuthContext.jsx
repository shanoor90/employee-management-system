import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextInstance";
import { clearStoredAuth, getStoredAuth, setStoredAuth } from "../Services/axiosConfig";

function readInitialAuthState() {
    const stored = getStoredAuth();
    if (stored?.token && stored?.user) {
        return { token: stored.token, user: stored.user };
    }
    return { token: null, user: null };
}

export const AuthProvider = ({ children }) => {
    const [authState, setAuthState] = useState(readInitialAuthState);

    const login = useCallback((authResponse) => {
        const nextState = {
            token: authResponse.token,
            user: {
                username: authResponse.username,
                email: authResponse.email,
                fullName: authResponse.fullName,
                role: authResponse.role,
            },
        };
        setStoredAuth(nextState);
        setAuthState(nextState);
    }, []);

    const logout = useCallback(() => {
        clearStoredAuth();
        setAuthState({ token: null, user: null });
    }, []);

    useEffect(() => {
        const handleUnauthorized = () => {
            setAuthState({ token: null, user: null });
        };
        window.addEventListener("auth:unauthorized", handleUnauthorized);
        return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
    }, []);

    const value = useMemo(() => {
        const role = authState.user?.role ?? null;
        const hasRole = (...roles) => Boolean(role && roles.includes(role));

        return {
            token: authState.token,
            user: authState.user,
            isAuthenticated: Boolean(authState.token && authState.user),
            login,
            logout,
            hasRole,
            isAdmin: role === "ADMIN",
            canManageEmployees: hasRole("ADMIN", "HR_MANAGER"),
            canManageDepartments: hasRole("ADMIN", "HR_MANAGER"),
            canDeleteDepartments: role === "ADMIN",
        };
    }, [authState, login, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
