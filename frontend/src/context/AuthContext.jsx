import {
    createContext,
    useCallback,
    useEffect,
    useState
} from "react";

import {
    loginUser,
    registerUser,
    getCurrentUser
} from "../services/authService";

import {
    getToken,
    setToken,
    removeToken
} from "../utils/tokenStorage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    const [expiresAt, setExpiresAt] = useState(null);

    const logout = useCallback(() => {
        removeToken();
        setUser(null);
        setExpiresAt(null);
    }, []);

    useEffect(() => {

        let active = true;

        async function initializeAuth() {

            const token = getToken();

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const currentUser = await getCurrentUser();

                if (active && getToken() === token) {
                    setUser(currentUser);

                    try {
                        const payload = token.split(".")[1]
                            .replace(/-/g, "+")
                            .replace(/_/g, "/");

                        const claims = JSON.parse(
                            window.atob(payload)
                        );

                        if (typeof claims.exp === "number") {
                            setExpiresAt(claims.exp * 1000);
                        }
                    } catch {
                        setExpiresAt(null);
                    }
                }

            } catch {

                if (active && getToken() === token) {
                    logout();
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        initializeAuth();

        return () => {
            active = false;
        };

    }, [logout]);

    useEffect(() => {

        window.addEventListener(
            "rescuelink:unauthorized",
            logout
        );

        return () => {
            window.removeEventListener(
                "rescuelink:unauthorized",
                logout
            );
        };

    }, [logout]);

    useEffect(() => {

        if (!expiresAt) {
            return;
        }

        const remaining = expiresAt - Date.now();

        if (remaining <= 0) {
            logout();
            return;
        }

        const timer = window.setTimeout(
            logout,
            remaining
        );

        return () => window.clearTimeout(timer);

    }, [expiresAt, logout]);

    async function login(credentials) {

        const response = await loginUser(credentials);

        setToken(response.accessToken);

        setUser(response.user);

        setExpiresAt(
            Date.now() + response.expiresIn * 1000
        );

        return response.user;
    }

    async function register(userData) {

        const response = await registerUser(userData);

        setToken(response.accessToken);

        setUser(response.user);

        setExpiresAt(
            Date.now() + response.expiresIn * 1000
        );

        return response.user;
    }

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}