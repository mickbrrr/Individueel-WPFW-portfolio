import { Link } from "react-router";

export default function ProjectCard({ project }) {
    return (
        <article>
            <h3>
                <Link to={`/projects/${project.id}`}>
                    {project.titel}
                </Link>
            </h3>

            <p>
                {project.categorie} - {new Date(project.datum).getFullYear()}
            </p>

            <p className="project-beschrijving">
                {project.beschrijving}
            </p>
        </article>
    );
}