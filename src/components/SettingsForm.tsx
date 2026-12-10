"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

interface SettingsFormProps {
  initialName: string;
  initialAvatar: string;
  dashboardHref: string;
}

export default function SettingsForm({
  initialName,
  initialAvatar,
  dashboardHref,
}: SettingsFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialName);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initialAvatar);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("full_name", fullName);
      if (file) {
        formData.append("profile_pic", file);
      }

      const res = await fetch("/api/profile", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update profile.");
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || dashboardHref);
      router.refresh();
    } catch {
      setErrorMsg("Network error while saving profile.");
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        background: "#0f172a",
        color: "#fff",
        padding: "40px 20px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          backdropFilter: "blur(12px)",
          padding: "35px",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "450px",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
        }}
      >
        <h2
          style={{
            marginTop: 0,
            color: "#38bdf8",
            fontWeight: 600,
            letterSpacing: "-0.5px",
          }}
        >
          Update Operator Profile
        </h2>
        <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "20px" }}>
          Manage display identity markers inside the system layer.
        </p>

        <img
          src={previewUrl}
          alt="Profile Picture"
          style={{
            width: "110px",
            height: "110px",
            borderRadius: "50%",
            objectFit: "cover",
            border: "3px solid #4f46e5",
            margin: "15px auto 25px auto",
            display: "block",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
          }}
        />

        {errorMsg && <div className="alert alert-error">❌ {errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div
            style={{
              marginBottom: "22px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <label
              htmlFor="full_name"
              style={{
                fontSize: "0.85rem",
                color: "#94a3b8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Full Name / Practitioner Designation
            </label>
            <input
              type="text"
              id="full_name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Nurse Chioma Adebayo"
              required
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(0,0,0,0.3)",
                color: "#fff",
                fontSize: "0.95rem",
              }}
            />
          </div>

          <div
            style={{
              marginBottom: "22px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <label
              htmlFor="profile_pic"
              style={{
                fontSize: "0.85rem",
                color: "#94a3b8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Upload Profile Picture (JPG, PNG)
            </label>
            <input
              type="file"
              id="profile_pic"
              accept="image/*"
              onChange={(e) => {
                const chosen = e.target.files?.[0] || null;
                setFile(chosen);
                if (chosen) {
                  setPreviewUrl(URL.createObjectURL(chosen));
                }
              }}
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(0,0,0,0.3)",
                color: "#fff",
                fontSize: "0.95rem",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              background: "#4f46e5",
              color: "#fff",
              padding: "14px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              width: "100%",
              fontSize: "0.95rem",
              marginTop: "10px",
            }}
          >
            {submitting ? "Saving..." : "Commit Profile Changes 💾"}
          </button>
        </form>

        <Link
          href={dashboardHref}
          style={{
            display: "block",
            textAlign: "center",
            marginTop: "20px",
            color: "#94a3b8",
            textDecoration: "none",
            fontSize: "0.85rem",
          }}
        >
          ← Cancel and Return to Workspace
        </Link>
      </div>
    </div>
  );
}
