"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { HeaderUser } from "@/lib/types";

interface ClinicHeaderProps {
  user: HeaderUser;
}

const ROLE_BADGE_CLASSES: Record<string, string> = {
  admin: "badge-admin",
  doctor: "badge-doctor",
  nurse: "badge-nurse",
  pharmacist: "badge-pharmacist",
  receptionist: "badge-receptionist",
  staff: "badge-staff",
};

export default function ClinicHeader({ user }: ClinicHeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const badgeClass = ROLE_BADGE_CLASSES[user.role] || "badge-staff";
  const canDownloadBackup = user.role === "doctor" || user.role === "admin";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <header className="mainframe-header">
      <div className="header-branding">
        <h1>🏥 Ozoheve EHR Hub</h1>
      </div>

      <div className="header-profile-section">
        <Link href="/settings" className="profile-link">
          <div className="profile-meta-card">
            <img
              src={user.profilePic}
              alt="User Profile"
              className="profile-avatar"
            />
            <div className="profile-text">
              <span className="profile-welcome">Active Session</span>
              <span className="profile-name">{user.fullName}</span>
            </div>
          </div>
        </Link>

        <span className={`role-badge ${badgeClass}`}>
          {user.role.toUpperCase()}
        </span>

        {canDownloadBackup && (
          <a
            href="/api/backup"
            className="backup-btn"
            title="Download SQL Database Backup"
          >
            ⬇ SQL Backup
          </a>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="shutdown-btn"
        >
          {loggingOut ? "Closing..." : "Logout 🔌"}
        </button>
      </div>
    </header>
  );
}
