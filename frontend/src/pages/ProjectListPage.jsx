import ProjectCard from "../components/ProjectCard.jsx";
import { useState, useEffect } from "react";
import { getProjects, createProject } from "../api/projectsApi.js";
import ProjectForm from "../components/ProjectForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export default function ProjectListPage() {
    

const { canEdit } = useAuth();
const [showForm, setShowForm] = useState(false);
const [message, setMessage] = useState("");

    const [projects, setProjects] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [filterVak, setFilterVak] = useState("alle");
const [sorteerTitel, setSorteerTitel] = useState("az");



useEffect(() => {
    getProjects()
        .then(data => setProjects(data))
        .catch(err => setError(err.message))
        .finally(() => setLoading(false));
}, []);


async function handleCreate(project) {
    await createProject(project);

    const data = await getProjects();
    setProjects(data);

    setShowForm(false);
    setMessage("Project succesvol toegevoegd.");
}

const geselecteerdeProjecten = projects.filter(project =>
    filterVak === "alle" ||
    project.categorie === filterVak
);

geselecteerdeProjecten.sort((a, b) => {
    if (sorteerTitel === "az") {
        return a.titel.localeCompare(b.titel);
    }

    return b.titel.localeCompare(a.titel);
});

if (loading) {
    return <p>Projecten worden geladen...</p>;
}

if (error) {
    return <p>{error}</p>;
}



   return (
    <section>
        <h1>Mijn portfolio projecten</h1>

        <p>Hier vind je mijn aantal aan werkte projecten.</p>

        <div className="project-controls">

            <div>
                <label htmlFor="filter-vak">
                    Filter op vak
                </label>

                <select
                    id="filter-vak"
                    value={filterVak}
                    onChange={event => setFilterVak(event.target.value)}
                >
                    <option value="alle">Alle projecten</option>
                    <option value="Database">Database</option>
                    <option value="Project">Project</option>
                    <option value="WPFW">WPFW</option>
                    <option value="PD">PD</option>
                </select>
            </div>

            <div>
                <label htmlFor="sorteer-titel">
                    Sorteer op titel
                </label>

                <select
                    id="sorteer-titel"
                    value={sorteerTitel}
                    onChange={event => setSorteerTitel(event.target.value)}
                >
                    <option value="az">A-Z</option>
                    <option value="za">Z-A</option>
                </select>
            </div>

        </div>

        <p id="project-aantal">
            {geselecteerdeProjecten.length} project(en) gevonden.
        </p>

        {message && <p role="status">{message}</p>}


        {geselecteerdeProjecten.length === 0 && (
            <p>Geen projecten gevonden.</p>
        )}

        <div id="projecten-lijst">
            {geselecteerdeProjecten.map(project => (
                <ProjectCard
                    key={project.id}
                    project={project}
                />
            ))}
        </div>

        {canEdit && (
    <div className="project-beheer">
        <button onClick={() => setShowForm(!showForm)}>
            {showForm ? "Annuleren" : "Project toevoegen"}
        </button>

        {showForm && (
            <ProjectForm onSubmit={handleCreate} />
        )}
    </div>
)}

        
    </section>
);
}
