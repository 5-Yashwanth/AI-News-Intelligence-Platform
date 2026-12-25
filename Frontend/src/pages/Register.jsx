import "../styles/login.css";
import "../styles/register.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import AuthService from "../services/AuthService";
import { useTheme } from "../context/ThemeContext";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name.trim() || !email.trim() || !password) {
            setError("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            setLoading(true);
            const response = await AuthService.register({
                name: name.trim(),
                email: email.trim(),
                password
            });

            setSuccess(
                typeof response.data === "string"
                    ? `${response.data} Redirecting to login...`
                    : "Account created! Redirecting to login..."
            );

            setTimeout(() => navigate("/"), 1500);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Registration failed. Try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <button
                type="button"
                className="auth-theme-btn"
                onClick={toggleTheme}
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label="Toggle theme"
            >
                {theme === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
            </button>

            <form className="register-box" onSubmit={handleRegister}>
                <div className="auth-brand">🤖 AI News</div>
                <h1>Create Account</h1>
                <p className="auth-subtitle">Start reading smarter in seconds</p>

                {error && <div className="auth-error">{error}</div>}
                {success && <div className="auth-success">{success}</div>}

                <label className="auth-label">Full Name</label>
                <input
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                />

                <label className="auth-label">Email</label>
                <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                />

                <label className="auth-label">Password</label>
                <input
                    type="password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                />

                <button type="submit" className="auth-submit-btn" disabled={loading}>
                    {loading ? "Creating account..." : "Register"}
                </button>

                <p className="auth-footer">
                    Already have an account?{" "}
                    <Link to="/">Login</Link>
                </p>
            </form>
        </div>
    );
}

export default Register;