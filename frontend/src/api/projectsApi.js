import { apiRequest } from "./apiClient";

export async function getProjects() {
    return await apiRequest("/projects");
}

export async function getProjectById(id, signal) {
    try {
        return await apiRequest(`/projects/${id}`, { signal });
    } catch (error) {
        if (error.status === 404) {
            return null;
        }

        throw error;
    }
}

export async function createProject(project) {
    return await apiRequest("/projects", {
        method: "POST",
        body: project
    });
}

export async function updateProject(id, project) {
    await apiRequest(`/projects/${id}`, {
        method: "PUT",
        body: project
    });
}

export async function deleteProject(id) {
    await apiRequest(`/projects/${id}`, {
        method: "DELETE"
    });
}