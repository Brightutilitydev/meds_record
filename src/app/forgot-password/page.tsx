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
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)",
          width: "100%",
          maxWidth: "420px",
          border: "1px solid #e2e8f0",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <h1 style={{ margin: 0, fontSize: "1.4rem", color: "#4f46e5" }}>
            🔑 Account Recovery
          </h1>
          <p
            style={{
              margin: "5px 0 0 0",
              color: "#475569",
              fontSize: "0.85rem",
            }}
          >
            Update system password registry
          </p>
        </div>

        {errorMsg && (
          <div className="alert alert-error">⚠️ {errorMsg}</div>
        )}
        {successMsg && (
          <div className="alert alert-success">✅ {successMsg}</div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          <label
            htmlFor="email"
            style={{
              display: "block",
              fontWeight: 600,
              marginBottom: "6px",
              fontSize: "0.85rem",
              color: "#475569",
            }}
          >
            Confirm Your Registered Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="doctor@hospital.com"
            style={{
              width: "100%",
              padding: "11px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              marginBottom: "15px",
              fontSize: "0.9rem",
              background: "#f8fafc",
              color: "#0f172a",
            }}
          />

          <label
            htmlFor="new_password"
            style={{
              display: "block",
              fontWeight: 600,
              marginBottom: "6px",
              fontSize: "0.85rem",
              color: "#475569",
            }}
          >
            New Secure Access Key
          </label>
          <input
            type="password"
            id="new_password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="••••••••"
            style={{
              width: "100%",
              padding: "11px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              marginBottom: "6px",
              fontSize: "0.9rem",
              background: "#f8fafc",
              color: "#0f172a",
            }}
          />
          <div
            style={{
              fontSize: "0.78rem",
              color: "#64748b",
              marginBottom: "15px",
              lineHeight: 1.3,
            }}
          >
            Must be at least 8 characters with letters, numbers, and a symbol.
          </div>

          <label
            htmlFor="confirm_password"
            style={{
              display: "block",
              fontWeight: 600,
              marginBottom: "6px",
              fontSize: "0.85rem",
              color: "#475569",
            }}
          >
            Confirm New Access Key
          </label>
          <input
            type="password"
            id="confirm_password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="••••••••"
            style={{
              width: "100%",
              padding: "11px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              marginBottom: "15px",
              fontSize: "0.9rem",
              background: "#f8fafc",
              color: "#0f172a",
            }}
          />

          <button
            type="submit"
            disabled={submitting}
            style={{
              background: "#4f46e5",
              color: "white",
              border: "none",
              padding: "12px",
              borderRadius: "8px",
              fontWeight: 600,
              cursor: "pointer",
              width: "100%",
              fontSize: "0.95rem",
              marginBottom: "15px",
            }}
          >
            {submitting ? "Updating..." : "Override Password Registry"}
          </button>

          <Link
            href="/"
            style={{
              display: "block",
              textAlign: "center",
              color: "#475569",
              textDecoration: "none",
              fontSize: "0.85rem",
              fontWeight: 500,
            }}
          >
            ⬅ Return to Login Gateway
          </Link>
        </form>
      </div>
    </div>
  );
}
