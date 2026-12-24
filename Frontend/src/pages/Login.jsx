
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, GraduationCap } from "lucide-react";
import API from "../services/api";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      // Call Spring Boot login API
      const response = await API.post("/auth/login", {
        email: email.trim(),
        password: password
      });

      const data = response.data;

      console.log("Login API Response:", data);

      // Check JWT token
      if (!data.token) {
        setError("Login successful, but token was not received.");
        return;
      }

      // Get user role
      const role = (
        data.role ||
        data.user?.role ||
        ""
      ).replace("ROLE_", "").toUpperCase();

      console.log("Logged-in User Role:", role);

      if (role !== "ADMIN" && role !== "FACULTY") {
        setError("User role not recognized: " + role);
        return;
      }

      // Store token and user details
      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user || {
          email: email.trim(),
          role: role
        })
      );

      // Navigate according to role
      if (role === "ADMIN") {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/faculty-dashboard", { replace: true });
      }

    } catch (err) {
      console.error("Login Error:", err);

      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.status === 403) {
        setError("Access forbidden. Please check backend security.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to connect to the server. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Logo */}
        <div className="login-logo">
          <GraduationCap size={42} />
        </div>

        <h1>Welcome Back!</h1>

        <p className="login-subtitle">
          Best Outgoing Student Portal
        </p>

        {/* Login Form */}
        <form onSubmit={handleLogin}>

          {/* Email */}
          <div className="login-field">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          {/* Password */}
          <div className="login-field">
            <label>Password</label>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="forgot-password">
            <Link to="/forgot-password">
              Forgot Password?
            </Link>
          </div>

          {/* Error Message */}
          {error && (
            <p
              style={{
                color: "red",
                marginBottom: "15px",
                fontSize: "14px"
              }}
            >
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default Login;
