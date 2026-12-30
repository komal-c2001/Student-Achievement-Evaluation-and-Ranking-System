
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, Eye, EyeOff } from "lucide-react";
import "./Login.css";

const API = "http://localhost:8080/api/auth";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // STEP 1: Send OTP
  async function handleSendOtp(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API}/forgot-password/send-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send OTP");
      }

      setStep(2);
      setMessage("OTP sent successfully to your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: Verify OTP and change password
  async function handleResetPassword(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API}/forgot-password/reset`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            otp,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed");
      }

      alert("Password changed successfully! Please login.");

      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Reset messages when changing step
  function goBack() {
    setStep(1);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <GraduationCap size={42} />
        </div>

        {step === 1 ? (
          <>
            <h1>Forgot Password?</h1>

            <p className="login-subtitle">
              Enter your registered email address.
              We will send you a 6-digit OTP.
            </p>

            <form onSubmit={handleSendOtp}>
              <div className="login-field">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p style={{ color: "red" }}>{error}</p>
              )}

              {message && (
                <p style={{ color: "green" }}>{message}</p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>Reset Password</h1>

            <p className="login-subtitle">
              OTP sent to <strong>{email}</strong>
            </p>

            <form onSubmit={handleResetPassword}>
              <div className="login-field">
                <label>Enter OTP</label>

                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  maxLength={6}
                  inputMode="numeric"
                  required
                />
              </div>

              <div className="login-field">
                <label>New Password</label>

                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />

                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </span>
                </div>
              </div>

              <div className="login-field">
                <label>Confirm Password</label>

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p style={{ color: "red" }}>{error}</p>
              )}

              {message && (
                <p style={{ color: "green" }}>{message}</p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Updating..." : "Change Password"}
              </button>
            </form>

            <p className="login-footer">
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                style={{
                  background: "none",
                  border: "none",
                  color: "#0D9488",
                  cursor: "pointer",
                }}
              >
                Resend OTP
              </button>
              {" | "}
              <button
                type="button"
                onClick={goBack}
                style={{
                  background: "none",
                  border: "none",
                  color: "#0D9488",
                  cursor: "pointer",
                }}
              >
                Change Email
              </button>
            </p>
          </>
        )}

        <p className="login-footer">
          <Link to="/">Back to Login</Link>
        </p>

      </div>
    </div>
  );
}

export default ForgotPassword;
