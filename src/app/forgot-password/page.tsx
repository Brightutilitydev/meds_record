"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update password.");
      } else {
        setSuccessMsg(
          data.message || "Password updated successfully! You can now log in."
        );
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setErrorMsg("Network error while updating password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page-shell recovery-page-shell">
      <div className="glass-card-login recovery-card">
        <div className="recovery-heading">
          <h1 className="recovery-title">
            🔑 Account Recovery
          </h1>
          <p className="subtitle">
            Reset your account password.
          </p>
        </div>

        {errorMsg && (
          <div className="alert alert-error">⚠️ {errorMsg}</div>
        )}
        {successMsg && (
          <div className="alert alert-success">✅ {successMsg}</div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="input-group">
            <label htmlFor="email">Confirm Your Registered Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="doctor@hospital.com"
              autoComplete="email"
            />
          </div>

          <div className="input-group">
            <label htmlFor="new_password">New Secure Access Key</label>
            <input
              type="password"
              id="new_password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <p className="recovery-hint">
              Must be at least 8 characters with letters, numbers, and a symbol.
            </p>
          </div>

          <div className="input-group">
            <label htmlFor="confirm_password">Confirm New Access Key</label>
            <input
              type="password"
              id="confirm_password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn-portal" disabled={submitting}>
            {submitting ? "Updating..." : "Override Password Registry"}
          </button>

          <Link href="/" className="recovery-return-link">
            ⬅ Return to Login Gateway
          </Link>
        </form>
      </div>
    </div>
  );
}
