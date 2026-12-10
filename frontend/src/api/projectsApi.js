export async function getProjects() {
    const response = await fetch("/api/projects");

    if (!response.ok) {
        throw new Error("Projecten ophalen mislukt");
    }

    return await response.json();
}
export async function getProjectById(id) {
    const response = await fetch(`/api/projects/${id}`);

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Project ophalen mislukt"); 
    }

    return await response.json();
}
export async function createProject(project) {
    const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(project)
    });

    if (response.status === 401) {
        throw new Error("Je moet eerst inloggen.");
    }

    if (response.status === 403) {
        throw new Error("Je hebt onvoldoende rechten.");
    }

    if (!response.ok) {
        throw new Error("Project toevoegen mislukt");
    }

    return await response.json();
}
export async function updateProject(id, project) {
    const response = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(project)
    });

    if (response.status === 401) {
        throw new Error("Je moet eerst inloggen.");
    }

    if (response.status === 403) {
        throw new Error("Je hebt onvoldoende rechten.");
    }

    if (!response.ok) {
        throw new Error("Project wijzigen mislukt");
    }
}
export async function deleteProject(id) {
    const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        credentials: "include"
    });

    if (response.status === 401) {
        throw new Error("Je moet eerst inloggen.");
    }

    if (response.status === 403) {
        throw new Error("Je hebt onvoldoende rechten.");
    }

    if (!response.ok) {
        throw new Error("Project verwijderen mislukt");
    }
}