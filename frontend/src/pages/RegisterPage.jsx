import { useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { useNavigate } from "react-router";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);

    const { signUp } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    try {
        await signUp(email, password);
        navigate("/login");
    } catch (err) {
        setError(err.message);
    }
}
return (
    <section className="auth-container">
        <h1>Registreren</h1>

        <form onSubmit={handleSubmit}>
            <label htmlFor="email">E-mailadres</label>
            <input
                id="email"
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
            />

            <label htmlFor="password">Wachtwoord</label>
            <input
                id="password"
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                minLength={6}
                required
            />

            {error && <p role="alert">{error}</p>}

            <button type="submit">Registreren</button>
        </form>
    </section>
);
}