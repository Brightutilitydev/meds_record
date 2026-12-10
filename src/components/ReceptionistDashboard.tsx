"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { HeaderUser, PatientRecord } from "@/lib/types";
import ClinicHeader from "./ClinicHeader";

interface ReceptionistDashboardProps {
  user: HeaderUser;
  totalToday: number;
  awaitingVitals: number;
  returningPatients: PatientRecord[];
  recentPatients: PatientRecord[];
  profileUpdated: boolean;
}

export default function ReceptionistDashboard({
  user,
  totalToday,
  awaitingVitals,
  returningPatients,
  recentPatients,
  profileUpdated,
}: ReceptionistDashboardProps) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [successMsg, setSuccessMsg] = useState(
    profileUpdated ? "Profile updated successfully." : ""
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requeueId, setRequeueId] = useState<number | null>(null);

  const normalizedQuery = searchQuery.toLowerCase().trim();
  const filteredReturning = normalizedQuery
    ? returningPatients.filter((p) => {
        const fullName = `${p.last_name} ${p.first_name}`.toLowerCase();
        const mrn = (p.mrn || "").toLowerCase();
        const pPhone = (p.phone || "").toLowerCase();
        return (
          fullName.includes(normalizedQuery) ||
          mrn.includes(normalizedQuery) ||
          pPhone.includes(normalizedQuery)
        );
      })
    : [];

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, gender, dob, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to register patient.");
      } else {
        setSuccessMsg(
          `Patient Registered Successfully! Assigned MRN: ${data.patient.mrn}`
        );
        setFirstName("");
        setLastName("");
        setDob("");
        setPhone("");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while registering patient.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequeue(patientId: number) {
    setSuccessMsg("");
    setErrorMsg("");
    setRequeueId(patientId);

    try {
      const res = await fetch(`/api/patients/${patientId}/requeue`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to re-queue patient.");
      } else {
        setSuccessMsg(
          "Returning patient successfully re-queued to Nurse Triage!"
        );
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while re-queueing patient.");
    } finally {
      setRequeueId(null);
    }
  }

  return (
    <div className="workstation-body">
      <ClinicHeader user={user} />

      <div className="master-screen-wrapper">
        <img
          src="/recept.jpg"
          alt="Admission Desk View"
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
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "20px",
              marginBottom: "25px",
            }}
          >
            <div
              style={{
                background: "white",
                padding: "20px",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #4f46e5",
              }}
            >
              <h3
                style={{
                  fontSize: "0.8rem",
                  color: "#64748b",
                  textTransform: "uppercase",
                  margin: "0 0 10px 0",
                  letterSpacing: "0.5px",
                }}
              >
                Total Registered Today
              </h3>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {totalToday}
              </div>
            </div>
            <div
              style={{
                background: "white",
                padding: "20px",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #f59e0b",
              }}
            >
              <h3
                style={{
                  fontSize: "0.8rem",
                  color: "#64748b",
                  textTransform: "uppercase",
                  margin: "0 0 10px 0",
                  letterSpacing: "0.5px",
                }}
              >
                Awaiting Vitals (Triage)
              </h3>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {awaitingVitals}
              </div>
            </div>
          </div>

          <div
            className="split-workspace-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 0.8fr",
              gap: "25px",
              alignItems: "start",
            }}
          >
            <div>
              <div className="panel-box">
                <h2
                  style={{
                    margin: "0 0 20px 0",
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    borderBottom: "1px solid #f1f5f9",
                    paddingBottom: "12px",
                  }}
                >
                  📝 New Patient Admission Form
                </h2>

                <form onSubmit={handleRegister}>
                  <div
                    className="form-grid"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "15px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        marginBottom: "10px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#64748b",
                        }}
                      >
                        First Name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        placeholder="Enter first name"
                        style={{
                          padding: "11px 13px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        marginBottom: "10px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#64748b",
                        }}
                      >
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        placeholder="Enter surname"
                        style={{
                          padding: "11px 13px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        marginBottom: "10px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#64748b",
                        }}
                      >
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        required
                        style={{
                          padding: "11px 13px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        marginBottom: "10px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#64748b",
                        }}
                      >
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        required
                        style={{
                          padding: "11px 13px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        gridColumn: "span 2",
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        marginBottom: "15px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#64748b",
                        }}
                      >
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 08031234567"
                        style={{
                          padding: "11px 13px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      background: "#4f46e5",
                      color: "white",
                      border: "none",
                      padding: "13px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      cursor: "pointer",
                      width: "100%",
                      fontSize: "0.9rem",
                    }}
                  >
                    {submitting
                      ? "Registering..."
                      : "Register & Route to Triage Queue"}
                  </button>
                </form>
              </div>

              <div className="panel-box">
                <h2
                  style={{
                    margin: "0 0 15px 0",
                    fontSize: "1.15rem",
                    fontWeight: 600,
                    borderBottom: "1px solid #f1f5f9",
                    paddingBottom: "12px",
                  }}
                >
                  🔄 Returning Patient Check-In (Re-Queue)
                </h2>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type name, MRN, or phone to find returning patient..."
                  style={{
                    width: "100%",
                    padding: "11px 13px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "0.9rem",
                    background: "#f8fafc",
                    marginBottom: "10px",
                  }}
                />

                {!normalizedQuery ? (
                  <p
                    style={{
                      fontSize: "0.82rem",
                      color: "#64748b",
                      textAlign: "center",
                      padding: "12px",
                      background: "#f8fafc",
                      borderRadius: "6px",
                      margin: 0,
                    }}
                  >
                    🔍 Start typing a returning patient&apos;s name, MRN, or
                    phone number above to pull up their file.
                  </p>
                ) : (
                  <div
                    className="table-responsive"
                    style={{
                      maxHeight: "220px",
                      overflowY: "auto",
                      marginTop: "10px",
                    }}
                  >
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr>
                          <th
                            style={{
                              textAlign: "left",
                              fontSize: "0.8rem",
                              color: "#64748b",
                              borderBottom: "1px solid #e2e8f0",
                              padding: "10px",
                            }}
                          >
                            MRN
                          </th>
                          <th
                            style={{
                              textAlign: "left",
                              fontSize: "0.8rem",
                              color: "#64748b",
                              borderBottom: "1px solid #e2e8f0",
                              padding: "10px",
                            }}
                          >
                            Patient Name
                          </th>
                          <th
                            style={{
                              textAlign: "left",
                              fontSize: "0.8rem",
                              color: "#64748b",
                              borderBottom: "1px solid #e2e8f0",
                              padding: "10px",
                            }}
                          >
                            Last Status
                          </th>
                          <th
                            style={{
                              textAlign: "right",
                              fontSize: "0.8rem",
                              color: "#64748b",
                              borderBottom: "1px solid #e2e8f0",
                              padding: "10px",
                            }}
                          >
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredReturning.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              style={{
                                textAlign: "center",
                                color: "#64748b",
                                padding: "14px",
                              }}
                            >
                              No matching returning patients found.
                            </td>
                          </tr>
                        ) : (
                          filteredReturning.map((ap) => (
                            <tr key={ap.id}>
                              <td
                                style={{
                                  fontWeight: 600,
                                  color: "#4f46e5",
                                  padding: "10px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                #{ap.mrn}
                              </td>
                              <td
                                style={{
                                  fontWeight: 500,
                                  color: "#0f172a",
                                  padding: "10px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                {ap.last_name} {ap.first_name}
                                <div
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "#64748b",
                                  }}
                                >
                                  {ap.phone}
                                </div>
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "0.7rem",
                                    background: "#f1f5f9",
                                    color: "#64748b",
                                    padding: "2px 8px",
                                    borderRadius: "12px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {ap.status}
                                </span>
                              </td>
                              <td
                                style={{
                                  textAlign: "right",
                                  padding: "10px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleRequeue(ap.id)}
                                  disabled={requeueId === ap.id}
                                  style={{
                                    background: "#059669",
                                    color: "white",
                                    border: "none",
                                    padding: "6px 12px",
                                    borderRadius: "6px",
                                    fontSize: "0.78rem",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {requeueId === ap.id
                                    ? "Queueing..."
                                    : "Re-Queue 🔄"}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="panel-box">
              <h3
                style={{
                  marginTop: 0,
                  color: "#64748b",
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  borderBottom: "1px solid #f1f5f9",
                  paddingBottom: "12px",
                  marginBottom: "10px",
                }}
              >
                🕒 Recent System Admissions
              </h3>
              <div className="table-responsive">
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          textAlign: "left",
                          fontSize: "0.8rem",
                          color: "#64748b",
                          borderBottom: "1px solid #e2e8f0",
                          padding: "12px 10px",
                        }}
                      >
                        Patient Name
                      </th>
                      <th
                        style={{
                          textAlign: "left",
                          fontSize: "0.8rem",
                          color: "#64748b",
                          borderBottom: "1px solid #e2e8f0",
                          padding: "12px 10px",
                        }}
                      >
                        Workflow Stage
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPatients.length === 0 ? (
                      <tr>
                        <td
                          colSpan={2}
                          style={{
                            textAlign: "center",
                            color: "#64748b",
                            padding: "16px",
                          }}
                        >
                          No recent entries found.
                        </td>
                      </tr>
                    ) : (
                      recentPatients.map((r) => (
                        <tr key={r.id}>
                          <td
                            style={{
                              fontWeight: 500,
                              color: "#0f172a",
                              padding: "14px 10px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            {r.first_name} {r.last_name}
                          </td>
                          <td
                            style={{
                              padding: "14px 10px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.72rem",
                                background: "#fef3c7",
                                color: "#d97706",
                                border: "1px solid #fde68a",
                                padding: "3px 10px",
                                borderRadius: "20px",
                                fontWeight: 700,
                                textTransform: "uppercase",
                              }}
                            >
                              ⏳ {r.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
