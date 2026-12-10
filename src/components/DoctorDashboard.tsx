"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { HeaderUser, PatientRecord } from "@/lib/types";
import ClinicHeader from "./ClinicHeader";

interface DoctorDashboardProps {
  user: HeaderUser;
  totalPatients: number;
  pendingRx: number;
  myEncounters: number;
  patients: PatientRecord[];
  initialNotice?: string;
}

export default function DoctorDashboard({
  user,
  totalPatients,
  pendingRx,
  myEncounters,
  patients,
  initialNotice = "",
}: DoctorDashboardProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [successMsg, setSuccessMsg] = useState(initialNotice);
  const [errorMsg, setErrorMsg] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const q = searchQuery.toLowerCase().trim();
  const filteredPatients = patients.filter((p) => {
    if (!q) return true;
    const name = `${p.last_name} ${p.first_name}`.toLowerCase();
    const mrn = (p.mrn || "").toLowerCase();
    return name.includes(q) || mrn.includes(q);
  });

  async function handleDelete(patientId: number) {
    if (
      !window.confirm(
        "Security Advisory: Purging this patient will destroy all associated clinical encounters and prescriptions. Execute full data erase?"
      )
    ) {
      return;
    }

    setSuccessMsg("");
    setErrorMsg("");
    setDeletingId(patientId);

    try {
      const res = await fetch(`/api/patients/${patientId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Purge execution failed.");
      } else {
        setSuccessMsg("Patient file permanently purged from system logs.");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while deleting patient.");
    } finally {
      setDeletingId(null);
    }
  }

  function renderStatusBadge(status: string) {
    const s = status.trim();
    if (s === "Vitals Taken") {
      return (
        <span
          style={{
            background: "#d1fae5",
            color: "#065f46",
            border: "1px solid #a7f3d0",
            display: "inline-block",
            padding: "3px 10px",
            borderRadius: "20px",
            fontSize: "0.72rem",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          ⚡ Vitals Taken
        </span>
      );
    }
    if (s === "Awaiting Vitals") {
      return (
        <span
          style={{
            background: "#fef3c7",
            color: "#d97706",
            border: "1px solid #fde68a",
            display: "inline-block",
            padding: "3px 10px",
            borderRadius: "20px",
            fontSize: "0.72rem",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          🕒 Awaiting Vitals
        </span>
      );
    }
    if (s === "Discharged") {
      return (
        <span
          style={{
            background: "#e0f2fe",
            color: "#0369a1",
            border: "1px solid #bae6fd",
            display: "inline-block",
            padding: "3px 10px",
            borderRadius: "20px",
            fontSize: "0.72rem",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          🚪 Discharged
        </span>
      );
    }
    return (
      <span
        style={{
          background: "#f1f5f9",
          color: "#475569",
          border: "1px solid #cbd5e1",
          display: "inline-block",
          padding: "3px 10px",
          borderRadius: "20px",
          fontSize: "0.72rem",
          fontWeight: 700,
          textTransform: "uppercase",
        }}
      >
        {s}
      </span>
    );
  }

  return (
    <div className="workstation-body">
      <ClinicHeader user={user} />

      <div className="master-screen-wrapper">
        <img
          src="/doctor.jpg"
          alt="Medical Operations Control"
          className="left-banner-sidebar"
        />

        <div className="right-workstation-side">
          {successMsg && (
            <div className="alert alert-success">✅ {successMsg}</div>
          )}
          {errorMsg && <div className="alert alert-error">❌ {errorMsg}</div>}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "20px",
              marginBottom: "30px",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #076df1",
                borderRadius: "12px",
                padding: "20px",
              }}
            >
              <h3
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  color: "#64748b",
                  letterSpacing: "0.5px",
                }}
              >
                Central Registry Volume
              </h3>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {totalPatients}
              </div>
            </div>

            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #eab308",
                borderRadius: "12px",
                padding: "20px",
              }}
            >
              <h3
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  color: "#64748b",
                  letterSpacing: "0.5px",
                }}
              >
                Global Active Queue
              </h3>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {pendingRx}
              </div>
            </div>

            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #10b981",
                borderRadius: "12px",
                padding: "20px",
              }}
            >
              <h3
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  color: "#64748b",
                  letterSpacing: "0.5px",
                }}
              >
                My Case Logs
              </h3>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {myEncounters}
              </div>
            </div>
          </div>

          <div className="panel-box">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "15px",
                borderBottom: "1px solid #f1f5f9",
                paddingBottom: "12px",
                marginBottom: "18px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>
                📋 Active Patient Registry Queue
              </h2>
              <img
                src="/officials.jpg"
                alt="Clinical Workspace"
                style={{
                  width: "55px",
                  height: "55px",
                  borderRadius: "10px",
                  objectFit: "cover",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type here to filter records immediately by name or MRN code..."
                style={{
                  width: "100%",
                  padding: "12px 15px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                  background: "#f8fafc",
                }}
              />
            </div>

            <div
              className="table-responsive"
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  fontSize: "0.9rem",
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "14px 16px",
                        fontWeight: 600,
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      MRN Code
                    </th>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "14px 16px",
                        fontWeight: 600,
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Patient Name
                    </th>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "14px 16px",
                        fontWeight: 600,
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Gender
                    </th>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "14px 16px",
                        fontWeight: 600,
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Birthdate
                    </th>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "14px 16px",
                        fontWeight: 600,
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Action Workspace Matrix
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: "center",
                          color: "#64748b",
                          padding: "30px",
                        }}
                      >
                        🎉 No patient files with completed triage metrics are
                        currently waiting in queue.
                      </td>
                    </tr>
                  ) : (
                    filteredPatients.map((p) => {
                      const isMale =
                        p.gender.trim().toLowerCase() === "male" ||
                        p.gender.trim().toLowerCase() === "m";
                      return (
                        <tr key={p.id}>
                          <td
                            style={{
                              fontWeight: 600,
                              color: "#076df1",
                              padding: "14px 16px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            #{p.mrn}
                          </td>
                          <td
                            style={{
                              fontWeight: 500,
                              padding: "14px 16px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                width: "100%",
                                gap: "10px",
                              }}
                            >
                              <span>
                                {p.last_name} {p.first_name}
                              </span>
                              {renderStatusBadge(p.status)}
                            </div>
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <span
                              style={{
                                padding: "2px 6px",
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                fontWeight: "bold",
                                background: isMale ? "#e0f2fe" : "#fce7f3",
                                color: isMale ? "#0369a1" : "#b91c1c",
                              }}
                            >
                              {p.gender}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            {p.dob}
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                gap: "8px",
                                alignItems: "center",
                              }}
                            >
                              <Link
                                href={`/patients/${p.id}`}
                                style={{
                                  textDecoration: "none",
                                  padding: "6px 12px",
                                  borderRadius: "4px",
                                  fontSize: "0.8rem",
                                  fontWeight: 600,
                                  background: "#076df1",
                                  color: "white",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Open File 📁
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDelete(p.id)}
                                disabled={deletingId === p.id}
                                style={{
                                  border: "none",
                                  padding: "6px 12px",
                                  borderRadius: "4px",
                                  fontSize: "0.8rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  background: "#fee2e2",
                                  color: "#dc2626",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {deletingId === p.id ? "Deleting..." : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
