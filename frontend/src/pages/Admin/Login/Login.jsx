
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowUpRight, LockKeyhole } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSubmitting(true);

        try {
            await login({ email, password });

            const destination =
                location.state?.from?.pathname ||
                "/api/admin/dashboard";

            navigate(destination, { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to login. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="admin-login-page">
            <div className="login-brand">
                <span className="login-brand-mark">A.</span>
                <span>STUDIO ADMIN</span>
            </div>

            <section className="login-card">
                <div className="login-icon">
                    <LockKeyhole size={22} />
                </div>

                <span className="eyebrow">WELCOME BACK</span>

                <h1>
                    Admin <span>Login.</span>
                </h1>

                <p>Sign in to manage your studio website.</p>

                <form onSubmit={handleSubmit}>
                    <div className="login-field">
                        <label htmlFor="email">Email Address</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="admin@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div className="login-field">
                        <label htmlFor="password">Password</label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="login-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="login-submit"
                        disabled={submitting}
                    >
                        {submitting ? "Signing In..." : "Sign In"}
                        {!submitting && <ArrowUpRight size={18} />}
                    </button>
                </form>

                <span className="login-footer">
                    Authorized studio administrators only.
                </span>
            </section>

            <p className="login-copyright">
                © 2026 Interior Design Studio. All rights reserved.
            </p>
        </main>
    );
};

export default Login;
