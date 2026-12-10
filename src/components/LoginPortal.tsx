"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPortal() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("receptionist");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid login credentials or inactive account.");
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || "/");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page-shell">
      <div className="top-bar">
        <header className="glass-nav">
          <div className="brand">
            <span>🏥</span>
            <span className="brand-gradient">Ozoheve EHR Hub</span>
          </div>
          <div className="nav-status">
            <span className="status-dot" />
            <span>Clinical Workstation Ready</span>
          </div>
        </header>
      </div>

      <main className="hero-container">
        <section className="hero-content">
          <div className="hero-badge">Electronic Health Record System</div>
          <h1>
            Welcome to <span>Ozoheve Clinic and Maternity</span>.
          </h1>
          <p>
            Coordinate front-desk check-ins, triage vitals, doctor consultations
            and billing, and pharmacy prescription dispensing across one
            connected clinical workflow.
          </p>
        </section>

        <section className="glass-card-login" aria-label="Staff Sign In">
          <h2>Terminal Access Portal</h2>
          <p className="subtitle">
            Sign in with your assigned clinical account and workstation role.
          </p>

          {error && (
            <div className="error-banner" role="alert">
              <strong>Access Denied:</strong> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="input-group">
              <label htmlFor="sys_email">Operator Email</label>
              <input
                type="email"
                id="sys_email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@ozoheveclinic.com"
                autoComplete="username"
                required
              />
            </div>

            <div className="input-group">
              <div className="password-row">
                <label htmlFor="sys_password">Password</label>
                <button
                  type="button"
                  className="toggle-pw-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                id="sys_password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="form-utilities">
              <Link href="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <div className="input-group">
              <label htmlFor="role">Workstation Role</label>
              <select
                id="role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="receptionist">Reception / Intake Desk</option>
                <option value="nurse">Triage / Nurse Station</option>
                <option value="doctor">Doctor Consultation Suite</option>
                <option value="pharmacist">Pharmacy Fulfillment Desk</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn-portal"
              disabled={submitting}
            >
              {submitting ? "Signing In..." : "Sign In to Workstation"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
