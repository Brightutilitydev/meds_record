"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { HeaderUser, PharmacyQueueItem } from "@/lib/types";
import ClinicHeader from "./ClinicHeader";

interface PharmacistDashboardProps {
  user: HeaderUser;
  activePrescriptions: PharmacyQueueItem[];
  dispensedOrders: PharmacyQueueItem[];
  profileUpdated: boolean;
}

export default function PharmacistDashboard({
  user,
  activePrescriptions,
  dispensedOrders,
  profileUpdated,
}: PharmacistDashboardProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [successMsg, setSuccessMsg] = useState(
    profileUpdated ? "Profile updated successfully." : ""
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [dispensingId, setDispensingId] = useState<number | null>(null);

  const q = searchQuery.toLowerCase().trim();
  const filterRow = (row: PharmacyQueueItem) => {
    if (!q) return true;
    return (
      row.patient_name.toLowerCase().includes(q) ||
      (row.mrn || "").toLowerCase().includes(q) ||
      row.medication_name.toLowerCase().includes(q)
    );
  };

  const filteredActive = activePrescriptions.filter(filterRow);
  const filteredDispensed = dispensedOrders.filter(filterRow);

  async function handleDispense(prescriptionId: number) {
    if (
      !window.confirm(
        "Confirm complete dispensation processing? This event updates historical charts and triggers audit logs."
      )
    ) {
      return;
    }

    setSuccessMsg("");
    setErrorMsg("");
    setDispensingId(prescriptionId);

    try {
      const res = await fetch(
        `/api/prescriptions/${prescriptionId}/dispense`,
        {
          method: "POST",
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Dispensing failed.");
      } else {
        setSuccessMsg(
          data.message ||
            `Prescription #${prescriptionId} dispensed successfully and logged securely.`
        );
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while dispensing prescription.");
    } finally {
      setDispensingId(null);
    }
  }

  return (
    <div className="workstation-body">
      <ClinicHeader user={user} />

      <div className="master-screen-wrapper">
        <img
          src="/pharm.jpg"
          alt="Pharmacy Logistics View"
          className="left-banner-sidebar"
        />

        <div className="right-workstation-side">
          <div
            className="header-panel"
            style={{
              background: "#ffffff",
              padding: "25px",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              marginBottom: "25px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "1.4rem",
                  color: "#0f172a",
                  fontWeight: 700,
                }}
              >
                💊 Pharmacy Fulfillment Desk
              </h1>
              <small style={{ color: "#475569", fontSize: "0.85rem" }}>
                Active Patient Queue &amp; Prescription Dispatch Registry (
                {activePrescriptions.length} Pending)
              </small>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search active or dispensed orders..."
              style={{
                width: "100%",
                maxWidth: "400px",
                padding: "12px 16px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                fontSize: "0.9rem",
                background: "#f8fafc",
              }}
            />
          </div>

          {successMsg && (
            <div className="alert alert-success">✅ {successMsg}</div>
          )}
          {errorMsg && <div className="alert alert-error">❌ {errorMsg}</div>}

          <div
            style={{
              margin: "30px 0 14px 0",
              fontSize: "1.05rem",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            ⏳ Pending Active Prescriptions ({filteredActive.length})
          </div>

          <div
            className="table-responsive"
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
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
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Order Index
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Patient Demographics
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Prescribed Formulation
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Clinical Regimen
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                      textAlign: "center",
                    }}
                  >
                    Action Desk
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredActive.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        padding: "40px",
                        textAlign: "center",
                        color: "#475569",
                        fontStyle: "italic",
                      }}
                    >
                      🎉 No pending active medication orders found in the queue.
                    </td>
                  </tr>
                ) : (
                  filteredActive.map((row) => (
                    <tr key={row.prescription_id}>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <strong style={{ color: "#d97706" }}>
                          #{row.prescription_id}
                        </strong>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <strong style={{ color: "#0f172a", fontWeight: 600 }}>
                          {row.patient_name}
                        </strong>{" "}
                        {row.mrn && (
                          <span style={{ color: "#475569", fontSize: "0.8rem" }}>
                            (#{row.mrn})
                          </span>
                        )}
                        <br />
                        <small style={{ color: "#475569" }}>
                          Encounter #{row.encounter_id}
                          {row.encounter_date ? ` • ${row.encounter_date}` : ""}
                        </small>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            background: "#e0f2fe",
                            color: "#0369a1",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                          }}
                        >
                          💊 {row.medication_name}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <div
                          style={{
                            display: "inline-block",
                            background: "#fef3c7",
                            color: "#b45309",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "0.85rem",
                            lineHeight: 1.4,
                            borderLeft: "4px solid #f59e0b",
                          }}
                        >
                          📋 <strong>{row.dosage}</strong> | {row.frequency} |{" "}
                          <strong>{row.duration}</strong>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                          textAlign: "center",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleDispense(row.prescription_id)}
                          disabled={dispensingId === row.prescription_id}
                          style={{
                            background: "#d97706",
                            color: "white",
                            border: "none",
                            padding: "10px 16px",
                            borderRadius: "6px",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {dispensingId === row.prescription_id
                            ? "Dispensing..."
                            : "Dispense Order"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              margin: "30px 0 14px 0",
              fontSize: "1.05rem",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            ✅ Dispensed Orders History (Last {filteredDispensed.length})
          </div>

          <div
            className="table-responsive"
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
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
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Order Index
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Patient Demographics
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Dispensed Formulation
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    Clinical Regimen
                  </th>
                  <th
                    style={{
                      background: "#f8fafc",
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      padding: "16px",
                      borderBottom: "1px solid #e2e8f0",
                      textAlign: "center",
                    }}
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredDispensed.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        padding: "40px",
                        textAlign: "center",
                        color: "#475569",
                        fontStyle: "italic",
                      }}
                    >
                      No dispensed prescriptions recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredDispensed.map((hist) => (
                    <tr key={hist.prescription_id}>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <strong style={{ color: "#475569" }}>
                          #{hist.prescription_id}
                        </strong>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <strong style={{ color: "#0f172a", fontWeight: 600 }}>
                          {hist.patient_name}
                        </strong>{" "}
                        {hist.mrn && (
                          <span style={{ color: "#475569", fontSize: "0.8rem" }}>
                            (#{hist.mrn})
                          </span>
                        )}
                        <br />
                        <small style={{ color: "#475569" }}>
                          Encounter #{hist.encounter_id}
                          {hist.encounter_date
                            ? ` • ${hist.encounter_date}`
                            : ""}
                        </small>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            background: "#e0f2fe",
                            color: "#0369a1",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                          }}
                        >
                          💊 {hist.medication_name}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <small style={{ color: "#475569" }}>
                          <strong>{hist.dosage}</strong> • {hist.frequency} •{" "}
                          <strong>{hist.duration}</strong>
                        </small>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          borderBottom: "1px solid #f1f5f9",
                          textAlign: "center",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            background: "#d1fae5",
                            color: "#065f46",
                            border: "1px solid #a7f3d0",
                            padding: "5px 12px",
                            borderRadius: "20px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                          }}
                        >
                          Dispensed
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
  );
}
