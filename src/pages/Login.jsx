import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { Eye, EyeOff } from "lucide-react";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const handleLogin = async (event) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const formData = new URLSearchParams();

            formData.append("username", email);
            formData.append("password", password);

            const response = await api.post(
                "/auth/login",
                formData,
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                }
            );

            localStorage.setItem(
                "access_token",
                response.data.access_token
            );

            const profileResponse = await api.get("/auth/me");

            localStorage.setItem(
                "user",
                JSON.stringify(profileResponse.data)
            );

            navigate("/dashboard");

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.detail ||
                "Login failed. Please check your email and password."
            );

        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="auth-page">

            <div className="auth-container">

                <div className="auth-brand">



                    <h1>RespiraCare</h1>

                    <p>
                        Respiratory Health Screening &
                        Patient Monitoring
                    </p>

                </div>


                <div className="auth-card">

                    <h2>Welcome Back</h2>

                    <p className="auth-subtitle">
                        Sign in to continue to your health dashboard.
                    </p>


                    <form onSubmit={handleLogin}>

                        <div className="form-group">

                            <label>Email</label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>Password</label>

                            <div className="password-wrapper">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>

                            </div>

                        </div>


                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}


                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            {loading ? "Logging in..." : "Log In"}
                        </button>

                    </form>


                    <p className="auth-footer">

                        Don't have an account?

                        {" "}

                        <Link to="/register">
                            Create account
                        </Link>

                    </p>

                </div>


                <p className="demo-note">
                    Academic screening system — not a medical diagnosis.
                </p>

            </div>

        </div>
    );
}


export default Login;