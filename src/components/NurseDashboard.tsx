"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import type { HeaderUser, PatientRecord, VitalRecord } from "@/lib/types";
import ClinicHeader from "./ClinicHeader";

interface NurseDashboardProps {
  user: HeaderUser;
  triagePatients: PatientRecord[];
  allRegistryPatients: PatientRecord[];
  vitalsHistoryMap: Record<number, VitalRecord[]>;
  profileUpdated: boolean;
}

export default function NurseDashboard({
  user,
  triagePatients,
  allRegistryPatients,
  vitalsHistoryMap,
  profileUpdated,
}: NurseDashboardProps) {
  const router = useRouter();
  const vitalsPanelRef = useRef<HTMLDivElement>(null);

  const [triageSearch, setTriageSearch] = useState("");
  const [registrySearch, setRegistrySearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<{
    id: number;
    name: string;
    mrn: string;
  } | null>(null);

  const [bloodPressure, setBloodPressure] = useState("");
  const [temperature, setTemperature] = useState("");
  const [pulseRate, setPulseRate] = useState("");
  const [weight, setWeight] = useState("");
  const [successMsg, setSuccessMsg] = useState(
    profileUpdated ? "Profile updated successfully." : ""
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const tq = triageSearch.toLowerCase().trim();
  const filteredTriage = triagePatients.filter((p) => {
    if (!tq) return true;
    const name = `${p.last_name} ${p.first_name}`.toLowerCase();
    return name.includes(tq) || (p.mrn || "").toLowerCase().includes(tq);
  });

  const rq = registrySearch.toLowerCase().trim();
  const filteredRegistry = allRegistryPatients.filter((p) => {
    if (!rq) return true;
    const name = `${p.last_name} ${p.first_name}`.toLowerCase();
    return (
      name.includes(rq) ||
      (p.mrn || "").toLowerCase().includes(rq) ||
      (p.phone || "").toLowerCase().includes(rq)
    );
  });

  function openVitalsForm(p: PatientRecord) {
    setSelectedPatient({
      id: p.id,
      name: `${p.last_name} ${p.first_name}`,
      mrn: p.mrn || String(p.id),
    });
    setBloodPressure("");
    setTemperature("");
    setPulseRate("");
    setWeight("");
    vitalsPanelRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSubmitVitals(e: FormEvent) {
    e.preventDefault();
    if (!selectedPatient) return;

    setSuccessMsg("");
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          bloodPressure,
          temperature,
          pulseRate,
          weight,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Database rejected vitals record.");
      } else {
        setSuccessMsg(
          "Patient triage vitals logged and dispatched to the active clinic queue."
        );
        setSelectedPatient(null);
        setBloodPressure("");
        setTemperature("");
        setPulseRate("");
        setWeight("");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while saving vitals.");
    } finally {
      setSubmitting(false);
    }
  }

  const historyRecords = selectedPatient
    ? vitalsHistoryMap[selectedPatient.id] || []
    : [];

  return (
    <div className="workstation-body">
      <ClinicHeader user={user} />

      <div className="master-screen-wrapper">
        <img
          src="/nurse.jpg"
          alt="Clinical Triage Center"
          className="left-banner-sidebar"
        />

        <div className="right-workstation-side">
          {successMsg && (
            <div className="alert alert-success">✅ {successMsg}</div>
          )}
          {errorMsg && <div className="alert alert-error">❌ {errorMsg}</div>}

          <div
            className="split-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1.1fr 0.9fr",
              gap: "25px",
              alignItems: "start",
            }}
          >
            <div>
              <div className="panel-box">
                <h2
                  style={{
                    margin: "0 0 20px 0",
                    fontSize: "1.2rem",
                    fontWeight: 600,
                    borderBottom: "1px solid #f1f5f9",
                    paddingBottom: "12px",
                  }}
                >
                  📋 Active Triage Waiting Queue
                </h2>
                <input
                  type="text"
                  value={triageSearch}
                  onChange={(e) => setTriageSearch(e.target.value)}
                  placeholder="Search active queue by name or MRN..."
                  style={{
                    width: "100%",
                    padding: "11px 13px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "0.9rem",
                    marginBottom: "15px",
                    background: "#f8fafc",
                  }}
                />

                <div className="table-responsive">
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "12px 14px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "left",
                          }}
                        >
                          MRN
                        </th>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "12px 14px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "left",
                          }}
                        >
                          Patient Name
                        </th>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "12px 14px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "center",
                          }}
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTriage.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            style={{
                              textAlign: "center",
                              padding: "25px",
                              color: "#475569",
                            }}
                          >
                            🎉 No patients currently awaiting triage vitals.
                          </td>
                        </tr>
                      ) : (
                        filteredTriage.map((p) => {
                          const hasHistory =
                            (vitalsHistoryMap[p.id]?.length ?? 0) > 0;
                          return (
                            <tr key={p.id}>
                              <td
                                style={{
                                  fontWeight: 600,
                                  color: "#059669",
                                  padding: "12px 14px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                #{p.mrn}
                              </td>
                              <td
                                style={{
                                  fontWeight: 500,
                                  padding: "12px 14px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                {p.last_name} {p.first_name}
                                {hasHistory && (
                                  <span
                                    style={{
                                      display: "inline-block",
                                      background: "#e0f2fe",
                                      color: "#0369a1",
                                      fontSize: "0.7rem",
                                      fontWeight: 700,
                                      padding: "2px 7px",
                                      borderRadius: "10px",
                                      marginLeft: "6px",
                                    }}
                                  >
                                    Returning
                                  </span>
                                )}
                              </td>
                              <td
                                style={{
                                  textAlign: "center",
                                  padding: "12px 14px",
                                  borderBottom: "1px solid #f1f5f9",
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => openVitalsForm(p)}
                                  style={{
                                    background: "#059669",
                                    color: "white",
                                    border: "none",
                                    padding: "7px 12px",
                                    borderRadius: "6px",
                                    fontSize: "0.78rem",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  Collect Vitals 🌡️
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel-box">
                <h2
                  style={{
                    margin: "0 0 20px 0",
                    fontSize: "1.2rem",
                    fontWeight: 600,
                    borderBottom: "1px solid #f1f5f9",
                    paddingBottom: "12px",
                  }}
                >
                  🔍 Returning Patient History & Lookup
                </h2>
                <input
                  type="text"
                  value={registrySearch}
                  onChange={(e) => setRegistrySearch(e.target.value)}
                  placeholder="Search any patient by name, MRN, or phone..."
                  style={{
                    width: "100%",
                    padding: "11px 13px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "0.9rem",
                    marginBottom: "15px",
                    background: "#f8fafc",
                  }}
                />

                <div
                  className="table-responsive"
                  style={{ maxHeight: "220px", overflowY: "auto" }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "10px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "left",
                          }}
                        >
                          MRN
                        </th>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "10px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "left",
                          }}
                        >
                          Patient Name
                        </th>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "10px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "left",
                          }}
                        >
                          Status
                        </th>
                        <th
                          style={{
                            background: "#f8fafc",
                            color: "#475569",
                            padding: "10px",
                            fontSize: "0.78rem",
                            textTransform: "uppercase",
                            borderBottom: "1px solid #e2e8f0",
                            textAlign: "right",
                          }}
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRegistry.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            style={{
                              textAlign: "center",
                              color: "#475569",
                              padding: "16px",
                            }}
                          >
                            No patient records found.
                          </td>
                        </tr>
                      ) : (
                        filteredRegistry.map((rp) => (
                          <tr key={rp.id}>
                            <td
                              style={{
                                fontWeight: 600,
                                color: "#059669",
                                padding: "10px",
                                borderBottom: "1px solid #f1f5f9",
                              }}
                            >
                              #{rp.mrn}
                            </td>
                            <td
                              style={{
                                fontWeight: 500,
                                color: "#0f172a",
                                padding: "10px",
                                borderBottom: "1px solid #f1f5f9",
                              }}
                            >
                              {rp.last_name} {rp.first_name}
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
                                  background: "#e2e8f0",
                                  color: "#334155",
                                  padding: "2px 8px",
                                  borderRadius: "10px",
                                  fontWeight: 600,
                                }}
                              >
                                {rp.status}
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
                                onClick={() => openVitalsForm(rp)}
                                style={{
                                  background: "#059669",
                                  color: "white",
                                  border: "none",
                                  padding: "7px 12px",
                                  borderRadius: "6px",
                                  fontSize: "0.78rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Review / Update 🌡️
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="panel-box" ref={vitalsPanelRef}>
              <h2
                style={{
                  margin: "0 0 20px 0",
                  fontSize: "1.2rem",
                  fontWeight: 600,
                  borderBottom: "1px solid #f1f5f9",
                  paddingBottom: "12px",
                }}
              >
                📈 Vital Signs Entry & Update Panel
              </h2>

              {!selectedPatient ? (
                <div
                  style={{
                    color: "#475569",
                    textAlign: "center",
                    padding: "50px 20px",
                    fontStyle: "italic",
                    fontSize: "0.9rem",
                    lineHeight: 1.5,
                  }}
                >
                  Select a patient from the active queue or registry lookup on
                  the left to review past history and record new visit metrics.
                </div>
              ) : (
                <form onSubmit={handleSubmitVitals}>
                  <div
                    style={{
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      padding: "15px",
                      borderRadius: "8px",
                      marginBottom: "20px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.75rem",
                        textTransform: "uppercase",
                        fontWeight: 700,
                        color: "#475569",
                        letterSpacing: "0.5px",
                      }}
                    >
                      Active Chart Target
                    </span>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: "1.15rem",
                        color: "#0f172a",
                        marginTop: "3px",
                      }}
                    >
                      {selectedPatient.name}
                    </div>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        color: "#059669",
                        marginTop: "2px",
                      }}
                    >
                      Tracking Code: {selectedPatient.mrn}
                    </div>
                  </div>

                  <label
                    htmlFor="blood_pressure"
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: "6px",
                      fontSize: "0.85rem",
                      color: "#475569",
                    }}
                  >
                    Blood Pressure (mmHg)
                  </label>
                  <input
                    type="text"
                    id="blood_pressure"
                    value={bloodPressure}
                    onChange={(e) => setBloodPressure(e.target.value)}
                    placeholder="e.g., 120/80"
                    required
                    style={{
                      width: "100%",
                      padding: "11px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      marginBottom: "18px",
                      fontSize: "0.9rem",
                      background: "#f8fafc",
                    }}
                  />

                  <div
                    className="input-group-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "15px",
                    }}
                  >
                    <div>
                      <label
                        htmlFor="temperature"
                        style={{
                          display: "block",
                          fontWeight: 600,
                          marginBottom: "6px",
                          fontSize: "0.85rem",
                          color: "#475569",
                        }}
                      >
                        Temperature (°C)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        id="temperature"
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                        placeholder="e.g., 36.8"
                        required
                        style={{
                          width: "100%",
                          padding: "11px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          marginBottom: "18px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="pulse_rate"
                        style={{
                          display: "block",
                          fontWeight: 600,
                          marginBottom: "6px",
                          fontSize: "0.85rem",
                          color: "#475569",
                        }}
                      >
                        Pulse Rate (BPM)
                      </label>
                      <input
                        type="number"
                        id="pulse_rate"
                        value={pulseRate}
                        onChange={(e) => setPulseRate(e.target.value)}
                        placeholder="e.g., 72"
                        required
                        style={{
                          width: "100%",
                          padding: "11px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          marginBottom: "18px",
                          fontSize: "0.9rem",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>

                  <label
                    htmlFor="weight"
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: "6px",
                      fontSize: "0.85rem",
                      color: "#475569",
                    }}
                  >
                    Body Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    id="weight"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g., 74.5"
                    required
                    style={{
                      width: "100%",
                      padding: "11px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      marginBottom: "18px",
                      fontSize: "0.9rem",
                      background: "#f8fafc",
                    }}
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      background: "#059669",
                      color: "white",
                      border: "none",
                      padding: "13px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      cursor: "pointer",
                      width: "100%",
                      fontSize: "0.95rem",
                      marginTop: "5px",
                    }}
                  >
                    {submitting
                      ? "Saving..."
                      : "Save & Commit Visit Vitals"}
                  </button>

                  <div
                    style={{
                      marginTop: "25px",
                      paddingTop: "20px",
                      borderTop: "1px dashed #cbd5e1",
                    }}
                  >
                    <h3
                      style={{
                        margin: "0 0 12px 0",
                        fontSize: "0.9rem",
                        textTransform: "uppercase",
                        color: "#475569",
                        letterSpacing: "0.5px",
                      }}
                    >
                      🕒 Previous Vitals History (Reference)
                    </h3>
                    {historyRecords.length > 0 ? (
                      <div style={{ maxHeight: "180px", overflowY: "auto" }}>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            fontSize: "0.8rem",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <thead>
                            <tr>
                              <th
                                style={{
                                  background: "#f1f5f9",
                                  padding: "8px 10px",
                                  fontSize: "0.72rem",
                                  textAlign: "left",
                                }}
                              >
                                Date
                              </th>
                              <th
                                style={{
                                  background: "#f1f5f9",
                                  padding: "8px 10px",
                                  fontSize: "0.72rem",
                                  textAlign: "left",
                                }}
                              >
                                BP
                              </th>
                              <th
                                style={{
                                  background: "#f1f5f9",
                                  padding: "8px 10px",
                                  fontSize: "0.72rem",
                                  textAlign: "left",
                                }}
                              >
                                Temp
                              </th>
                              <th
                                style={{
                                  background: "#f1f5f9",
                                  padding: "8px 10px",
                                  fontSize: "0.72rem",
                                  textAlign: "left",
                                }}
                              >
                                Pulse
                              </th>
                              <th
                                style={{
                                  background: "#f1f5f9",
                                  padding: "8px 10px",
                                  fontSize: "0.72rem",
                                  textAlign: "left",
                                }}
                              >
                                Wt
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {historyRecords.map((r, idx) => (
                              <tr key={idx}>
                                <td
                                  style={{
                                    padding: "8px 10px",
                                    borderBottom: "1px solid #f1f5f9",
                                  }}
                                >
                                  {r.recorded_at}
                                </td>
                                <td
                                  style={{
                                    padding: "8px 10px",
                                    borderBottom: "1px solid #f1f5f9",
                                  }}
                                >
                                  <b>{r.blood_pressure}</b>
                                </td>
                                <td
                                  style={{
                                    padding: "8px 10px",
                                    borderBottom: "1px solid #f1f5f9",
                                  }}
                                >
                                  {r.temperature}°C
                                </td>
                                <td
                                  style={{
                                    padding: "8px 10px",
                                    borderBottom: "1px solid #f1f5f9",
                                  }}
                                >
                                  {r.pulse_rate}
                                </td>
                                <td
                                  style={{
                                    padding: "8px 10px",
                                    borderBottom: "1px solid #f1f5f9",
                                  }}
                                >
                                  {r.weight}kg
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p
                        style={{
                          fontSize: "0.82rem",
                          color: "#475569",
                          background: "#f8fafc",
                          padding: "10px",
                          borderRadius: "6px",
                          textAlign: "center",
                          margin: 0,
                        }}
                      >
                        First-time visit: No previous vitals recorded.
                      </p>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
