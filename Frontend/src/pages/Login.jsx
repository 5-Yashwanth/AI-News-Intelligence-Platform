import "../styles/login.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import AuthService from "../services/AuthService";
import { useTheme } from "../context/ThemeContext";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter both email and password.");
            return;
        }

        try {
            setLoading(true);
            const response = await AuthService.login({
                email: email.trim(),
                password
            });

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("email", email.trim());
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Invalid email or password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <button
                type="button"
                className="auth-theme-btn"
                onClick={toggleTheme}
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label="Toggle theme"
            >
                {theme === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
            </button>

            <form className="login-box" onSubmit={handleLogin}>
                <div className="auth-brand">🤖 AI News</div>
                <h1>Welcome back</h1>
                <p className="auth-subtitle">Sign in to your personalized feed</p>

                {error && <div className="auth-error">{error}</div>}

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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                />

                <button type="submit" className="auth-submit-btn" disabled={loading}>
                    {loading ? "Signing in..." : "Login"}
                </button>

                <p className="auth-footer">
                    Don&apos;t have an account?{" "}
                    <Link to="/register">Register</Link>
                </p>
            </form>
        </div>
    );
}

export default Login;