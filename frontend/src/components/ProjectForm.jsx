import { useState } from "react";

export default function ProjectForm({ project, onSubmit }) {
    const [titel, setTitel] = useState(project?.titel ?? "");
    const [beschrijving, setBeschrijving] = useState(project?.beschrijving ?? "");
    const [categorie, setCategorie] = useState(project?.categorie ?? "");
    const [gitHubUrl, setGitHubUrl] = useState(project?.gitHubUrl ?? "");
    const [error, setError] = useState(null);
    const [datum, setDatum] = useState(project?.datum?.slice(0, 10) ?? new Date().toISOString().slice(0, 10));
    

    async function handleSubmit(event) {
        event.preventDefault();
        setError(null);

        try {
            await onSubmit({
                titel,
                beschrijving,
                categorie,
                gitHubUrl,
                datum
            });
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="titel">Titel</label>
            <input
                id="titel"
                value={titel}
                onChange={event => setTitel(event.target.value)}
                required
            />

            <label htmlFor="beschrijving">Beschrijving</label>
            <textarea
                id="beschrijving"
                value={beschrijving}
                onChange={event => setBeschrijving(event.target.value)}
                required
            />

            <label htmlFor="categorie">Categorie</label>
            <input
                id="categorie"
                value={categorie}
                onChange={event => setCategorie(event.target.value)}
                required
            />

            <label htmlFor="gitHubUrl">GitHub URL</label>
            <input
                id="gitHubUrl"
                type="url"
                value={gitHubUrl}
                onChange={event => setGitHubUrl(event.target.value)}
                required
            />

            <label htmlFor="datum">Datum</label>
            <input
                id="datum"
                type="date"
                value={datum}
                onChange={event => setDatum(event.target.value)}
                required
            />

            {error && <p role="alert">{error}</p>}

            <button type="submit">Opslaan</button>
        </form>
    );
}