import { createContext, useContext, useState, useEffect } from "react";
import {
    login,
    register,
    logout,
    getCurrentUser
} from "../api/authApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getCurrentUser()
            .then(data => setUser(data))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);


    async function signIn(email, password) {
    await login(email, password);
    const currentUser = await getCurrentUser();
    setUser(currentUser);
}

async function signUp(email, password) {
    await register(email, password);
}

async function signOut() {
    try {
        await logout();
    } catch (error) {
        if (error.status !== 401) {
            throw error;
        }
    }

    setUser(null);
}


const isAdmin = user?.roles?.includes("Admin") ?? false;
const isEditor = user?.roles?.includes("Editor") ?? false;
const canEdit = isAdmin || isEditor;


    return (
    <AuthContext.Provider
        value={{
            user,
            loading,
            signIn,
            signUp,
            signOut,
            isAdmin,
            isEditor,
            canEdit
        }}
    >
        {children}
    </AuthContext.Provider>
);
}



export function useAuth() {
    return useContext(AuthContext);
}