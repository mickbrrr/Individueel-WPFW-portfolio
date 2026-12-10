export async function getBlogPosts() {
    const response = await fetch("/api/blogposts");

    if (!response.ok) {
        throw new Error("Blogberichten ophalen mislukt");
    }

    return await response.json();
}

export async function getBlogPostById(id) {
    const response = await fetch(`/api/blogposts/${id}`);

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Blogbericht ophalen mislukt");
    }

    return await response.json();
}
export async function createBlogPost(blogPost) {
    const response = await fetch("/api/blogposts", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(blogPost)
    });

    if (response.status === 401) {
        throw new Error("Je moet eerst inloggen.");
    }

    if (response.status === 403) {
        throw new Error("Je hebt onvoldoende rechten.");
    }

    if (!response.ok) {
        throw new Error("Blogbericht toevoegen mislukt");
    }

    return await response.json();
}
export async function updateBlogPost(id, blogPost) {
    const response = await fetch(`/api/blogposts/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(blogPost)
    });

    if (response.status === 401) {
        throw new Error("Je moet eerst inloggen.");
    }

    if (response.status === 403) {
        throw new Error("Je hebt onvoldoende rechten.");
    }

    if (!response.ok) {
        throw new Error("Blogbericht wijzigen mislukt");
    }
}
export async function deleteBlogPost(id) {
    const response = await fetch(`/api/blogposts/${id}`, {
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
        throw new Error("Blogbericht verwijderen mislukt");
    }
}

