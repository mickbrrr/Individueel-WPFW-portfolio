import { apiRequest } from "./apiClient";

export async function getBlogPosts() {
    return await apiRequest("/blogposts");
}

export async function getBlogPostById(id, signal) {
    try {
        return await apiRequest(`/blogposts/${id}`, { signal });
    } catch (error) {
        if (error.status === 404) {
            return null;
        }

        throw error;
    }
}

export async function createBlogPost(blogPost) {
    return await apiRequest("/blogposts", {
        method: "POST",
        body: blogPost
    });
}

export async function updateBlogPost(id, blogPost) {
    await apiRequest(`/blogposts/${id}`, {
        method: "PUT",
        body: blogPost
    });
}

export async function deleteBlogPost(id) {
    await apiRequest(`/blogposts/${id}`, {
        method: "DELETE"
    });
}