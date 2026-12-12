import BlogPostForm from "../components/BlogPostForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useNavigate } from "react-router";

import { useParams } from "react-router";
import { useState, useEffect } from "react";
import {
    getBlogPostById,
    updateBlogPost,
    deleteBlogPost
} from "../api/blogpostsApi.js";  

export default function BlogPostDetailPage() {
    const { postId } = useParams();
    const [blogpost, setBlogPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { canEdit } = useAuth();
const navigate = useNavigate();

const [editing, setEditing] = useState(false);
const [message, setMessage] = useState("");


   useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);
    setBlogPost(null);

    getBlogPostById(postId, controller.signal)
        .then(data => {
            if (!controller.signal.aborted) {
                setBlogPost(data);
            }
        })
        .catch(err => {
            if (!controller.signal.aborted) {
                setError(err.message);
            }
        })
        .finally(() => {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        });

    return () => controller.abort();
}, [postId]);

    async function handleUpdate(data) {
    await updateBlogPost(postId, data);

    const updatedBlogPost = await getBlogPostById(postId);
    setBlogPost(updatedBlogPost);

    setEditing(false);
    setMessage("Blogbericht succesvol gewijzigd.");
}

async function handleDelete() {
    if (!window.confirm("Weet je zeker dat je dit blogbericht wilt verwijderen?")) {
        return;
    }

    try {
        await deleteBlogPost(postId);
        navigate("/blogposts");
    } catch (err) {
        setMessage(err.message);
    }
}

    if (loading) {
        return <p>Blogbericht wordt geladen...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!blogpost) {
        return <p>Blogbericht niet gevonden.</p>;
    }

    return (
        <section>
            <h1>{blogpost.titel}</h1>
<p>{blogpost.inhoud}</p>
<p>
    Datum: {new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}
</p>
{message && <p role="status">{message}</p>}

{canEdit && (
    <>
        <button onClick={() => setEditing(!editing)}>
            {editing ? "Annuleren" : "Wijzigen"}
        </button>

        <button onClick={handleDelete}>
            Verwijderen
        </button>

        {editing && (
            <BlogPostForm 
                key={postId}
                blogPost={blogpost}
                onSubmit={handleUpdate}
            />
        )}
    </>
)}
        </section>
    );
}   