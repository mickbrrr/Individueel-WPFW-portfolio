import { useParams } from "react-router";
import { useState, useEffect } from "react";
import {getProjectById,updateProject,deleteProject} from "../api/projectsApi.js";
import ProjectForm from "../components/ProjectForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useNavigate } from "react-router";

export default function ProjectDetailPage() {
    const {projectId} = useParams();
    const [project, setProject] = useState(null);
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
    setProject(null);

    getProjectById(projectId, controller.signal)
        .then(data => {
            if (!controller.signal.aborted) {
                setProject(data);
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
}, [projectId]);

async function handleUpdate(data) {
    await updateProject(projectId, data);

    const updatedProject = await getProjectById(projectId);
    setProject(updatedProject);

    setEditing(false);
    setMessage("Project succesvol gewijzigd.");
}

async function handleDelete() {
    if (!window.confirm("Weet je zeker dat je dit project wilt verwijderen?")) {
        return;
    }

    try {
        await deleteProject(projectId);
        navigate("/projects");
    } catch (err) {
        setMessage(err.message);
    }
}

if (loading) {
    return <p>Project wordt geladen...</p>;
}

if (error) {
    return <p>{error}</p>;
}

if (!project) {
    return <p>Project niet gevonden.</p>;
}

    return (
        <section>
            <h1>{project.titel}</h1>
<p className="project-beschrijving">
    {project.beschrijving}
</p>
<p>Categorie: {project.categorie}</p>
<p>Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}</p>
<a href={project.gitHubUrl} target="_blank" rel="noopener noreferrer">
                GitHub
            </a>

            {message && <p role="status">{message}</p>}

{canEdit && (
    <div className="project-beheer">
        <button onClick={() => setEditing(!editing)}>
            {editing ? "Annuleren" : "Wijzigen"}
        </button>

        <button onClick={handleDelete}>
            Verwijderen
        </button>

        {editing && (
            <ProjectForm
                key={projectId}
                project={project}
                onSubmit={handleUpdate}
            />
        )}
    </div>
)}



        </section>
    );
}