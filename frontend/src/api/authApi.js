import { apiRequest } from "./apiClient";

export async function login(email, password) {
    return await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password }
    });
}

export async function register(email, password) {
    return await apiRequest("/auth/register", {
        method: "POST",
        body: { email, password }
    });
}

export async function logout() {
    return await apiRequest("/auth/logout", {
        method: "POST"
    });
}

export async function getCurrentUser() {
    try {
        return await apiRequest("/auth/me");
    } catch (error) {
        if (error.status === 401) {
            return null;
        }

        throw error;
    }
}