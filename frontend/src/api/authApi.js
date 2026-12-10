export async function login(email, password) {
    const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        throw new Error("Inloggen mislukt");
    }

    return await response.json();
}


export async function register(email, password) {
    const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        throw new Error("Registratie mislukt");
    }

    return await response.json();
}


export async function logout() {
    const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error("Uitloggen mislukt");
    }

    return await response.json();
}


export async function getCurrentUser() {
    const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include"
    });

    if (response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Gebruiker ophalen mislukt");
    }

    return await response.json();
}