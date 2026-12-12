import { useState, useId } from "react";

export default function BlogPostForm({blogPost,onSubmit,defaultSidebar = false}) {
    const formId = useId();
    const [titel, setTitel] = useState(blogPost?.titel ?? "");
    const [inhoud, setInhoud] = useState(blogPost?.inhoud ?? "");
    const [error, setError] = useState(null);
    const [isSidebar, setIsSidebar] = useState(
    blogPost?.isSidebar ?? defaultSidebar

);

    async function handleSubmit(event) {
        event.preventDefault();
        setError(null);

        try {
            await onSubmit({
                titel,
                inhoud,
                 isSidebar,
    publicatiedatum: blogPost?.publicatiedatum 
        ?? new Date().toISOString()
            });
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor={formId + "-titel"}>Titel</label>
            <input
            id={formId + "-titel"}
                value={titel}
                onChange={event => setTitel(event.target.value)}
                required
            />

            <label htmlFor={formId + "-inhoud"}>Inhoud</label>
            <textarea
                id={formId + "-inhoud"}
                value={inhoud}
                onChange={event => setInhoud(event.target.value)}
                required
            />
            {error && <p role="alert">{error}</p>}

            <label htmlFor={formId + "-isSidebar"}>Plaatsing</label>
            <select 
            id={formId + "-isSidebar"}
    value={String(isSidebar)}
    onChange={event => setIsSidebar(event.target.value === "true")}
>
    <option value="false">Blogpagina</option>
    <option value="true">Rechterzijbalk</option>
</select>

            <button type="submit">Opslaan</button>
        </form>
    );
}