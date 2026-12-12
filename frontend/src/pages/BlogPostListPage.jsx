import BlogPostForm from "../components/BlogPostForm.jsx";
import BlogPostCard from "../components/BlogPostCard.jsx";
import Weather from "../components/Weather.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useState, useEffect } from "react";
import { getBlogPosts, createBlogPost } from "../api/blogpostsApi.js";

export default function BlogPostListPage() {
    const [blogposts, setBlogPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { canEdit } = useAuth();
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");
    

    useEffect(() => {
        getBlogPosts()
            .then(data => setBlogPosts(data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function handleCreate(blogpost) {
        await createBlogPost(blogpost);

        const data = await getBlogPosts();
        setBlogPosts(data);

        setShowForm(false);
        setMessage("Blogbericht succesvol toegevoegd.");
    }

    const gewoneBlogposts = blogposts.filter(
        blogpost => !blogpost.isSidebar
    );

    const sidebarBlogposts = blogposts.filter(
        blogpost => blogpost.isSidebar
    );

    return (
        <div className="blog-layout">

            <div className="blog-content">

                {message && <p role="status">{message}</p>}

                {loading && (
                    <p>Blogberichten worden geladen...</p>
                )}

                {error && <p role="alert">{error}</p>}

                {!loading && !error && blogposts.length === 0 && (
                    <p>Geen blogberichten gevonden.</p>
                )}


                {gewoneBlogposts.map(blogpost => (
                    <BlogPostCard
                        key={blogpost.id}
                        blogpost={blogpost}
                    />
                ))}

                {canEdit && (
                    <div className="blog-beheer">
                        <button onClick={() => setShowForm(!showForm)}>
                            {showForm ? "Annuleren" : "Blogbericht toevoegen"}
                        </button>

                        {showForm && (
                            <BlogPostForm onSubmit={handleCreate} />
                        )}
                    </div>
                )}

            </div>

            <aside className="blog-sidebar">
    <h2>Meer informatie</h2>

    <Weather />

    {sidebarBlogposts.map(blogpost => (
        <div className="sidebar-post" key={blogpost.id}>
            <BlogPostCard blogpost={blogpost} />
        </div>
    ))}

    
</aside>

        </div>
    );
}