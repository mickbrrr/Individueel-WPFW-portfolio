import { Link, Route, Routes } from "react-router";
import ProjectDetailPage from "./pages/ProjectDetailPage.jsx";
import ProjectListPage from "./pages/ProjectListPage.jsx";
import BlogPostListPage from "./pages/BlogPostListPage.jsx";
import BlogPostDetailPage from "./pages/BlogPostDetailPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import { useAuth } from "./auth/AuthContext.jsx";

export default function App() {
    const { user, signOut } = useAuth();

    return (
        <>
            <header>
                <div className="Naam">
                    <h4>MICK RIHEN BRUTUS</h4>
                </div>

                <div className="nav-container">
                    <nav>
                        <Link to="/">Wie ben ik</Link> |{" "}
                        <Link to="/projects">Projecten</Link> |{" "}
                        <Link to="/blogposts">Blog</Link> |{" "}

                        {user ? (
                            <>
                                <span>{user.email}</span>{" "}
                                <span>Rol: {user.roles.join(", ")}</span>
                                <button onClick={signOut}>
                                    Uitloggen
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">Inloggen</Link> |{" "}
                                <Link to="/register">Registreren</Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/projects" element={<ProjectListPage />} />
                    <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
                    <Route path="/blogposts" element={<BlogPostListPage />} />
                    <Route path="/blogposts/:postId" element={<BlogPostDetailPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>

            <footer>
                <p>Portfolio van Mick Rihen Brutus</p>
            </footer>
        </>
    );
}