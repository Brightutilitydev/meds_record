"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type {
  EncounterHistoryItem,
  HeaderUser,
  PatientRecord,
  VitalRecord,
} from "@/lib/types";
import ClinicHeader from "./ClinicHeader";

interface PatientCaseViewProps {
  user: HeaderUser;
  patient: PatientRecord;
  latestVitals: VitalRecord | null;
  history: EncounterHistoryItem[];
}

export default function PatientCaseView({
  user,
  patient,
  latestVitals,
  history,
}: PatientCaseViewProps) {
  const router = useRouter();

  const [symptoms, setSymptoms] = useState("");
  const [clinicalNote, setClinicalNote] = useState("");
  const [diagnosisCode, setDiagnosisCode] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentDescription, setPaymentDescription] = useState("");
  const [medicationName, setMedicationName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [duration, setDuration] = useState("");

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [balanceInputs, setBalanceInputs] = useState<
    Record<
      number,
      { amount: string; method: string; desc: string; busy?: boolean }
    >
  >({});

  async function handleDeletePatient() {
    if (
      !window.confirm(
        `⚠️ PERMANENT DELETION WARNING:\n\nAre you sure you want to completely delete ${patient.first_name} ${patient.last_name} from the entire clinic database?\n\nThis will wipe their master profile, vitals, visits, and prescriptions across both Doctor and Receptionist dashboards.`
      )
    ) {
      return;
    }

    setErrorMsg("");
    try {
      const res = await fetch(`/api/patients/${patient.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to delete patient file.");
        return;
      }
      router.push("/dashboard/doctor?patient_deleted=1");
      router.refresh();
    } catch {
      setErrorMsg("Network error while deleting patient.");
    }
  }

  async function handleSubmitEncounter(e: FormEvent) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/encounters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patient.id,
          symptoms,
          clinicalNote,
          diagnosisCode,
          totalAmount,
          amountPaid,
          paymentMethod,
          paymentDescription,
          medicationName,
          dosage,
          frequency,
          duration,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to commit encounter.");
      } else {
        setSuccessMsg(
          "Clinical encounter, visit billing, and payment details securely saved to database."
        );
        setSymptoms("");
        setClinicalNote("");
        setDiagnosisCode("");
        setTotalAmount("");
        setAmountPaid("");
        setPaymentDescription("");
        setMedicationName("");
        setDosage("");
        setFrequency("");
        setDuration("");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while saving encounter.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePayBalance(e: FormEvent, encounterId: number) {
    e.preventDefault();
    const entry = balanceInputs[encounterId];
    if (!entry || !entry.amount) return;

    setSuccessMsg("");
    setErrorMsg("");
    setBalanceInputs((prev) => ({
      ...prev,
      [encounterId]: { ...prev[encounterId], busy: true },
    }));

    try {
      const res = await fetch(`/api/encounters/${encounterId}/pay-balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          additionalPayment: entry.amount,
          balanceMethod: entry.method || "Cash",
          balanceDesc: entry.desc || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update balance.");
      } else {
        setSuccessMsg(
          "Clinical encounter, visit billing, and payment details securely saved to database."
        );
        setBalanceInputs((prev) => {
          const copy = { ...prev };
          delete copy[encounterId];
          return copy;
        });
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while clearing balance.");
    }
  }

  async function handleClearOrder(rxId: number) {
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch(`/api/prescriptions/${rxId}/clear`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to clear order.");
      } else {
        setSuccessMsg(
          "Fulfilled order and corresponding encounter cleanly purged from history timeline."
        );
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while clearing order.");
    }
  }

  const totalVisits = history.length;

  return (
    <div className="workstation-body">
      <ClinicHeader user={user} />

      <div className="master-screen-wrapper">
        <img
          src="/tools.jpg"
          alt="Medical Operations Tracking Portal"
          className="left-banner-sidebar"
        />

        <div
          className="right-workstation-side"
          style={{ background: "#f8fafc" }}
        >
          <div style={{ marginBottom: "14px" }}>
            <Link
              href="/dashboard/doctor"
              style={{
                color: "#076df1",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              ← Back to Doctor Queue
            </Link>
          </div>

          <div
            className="profile-banner"
            style={{
              background: "linear-gradient(135deg, #004781, #076df1)",
              color: "white",
              padding: "25px",
              borderRadius: "12px",
              marginBottom: "30px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "20px",
              alignItems: "center",
              boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            }}
          >
            <div>
              <h3
                style={{
                  margin: 0,
                  color: "#cbd5e1",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Patient Profile Name
              </h3>
              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: "#f8fafc",
                }}
              >
                {patient.first_name} {patient.last_name}
              </p>
            </div>
            <div>
              <h3
                style={{
                  margin: 0,
                  color: "#cbd5e1",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                System Tracking ID
              </h3>
              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: "#f8fafc",
                }}
              >
                #{patient.mrn}
              </p>
            </div>
            <div>
              <h3
                style={{
                  margin: 0,
                  color: "#cbd5e1",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Biological Demographics
              </h3>
              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: "#f8fafc",
                }}
              >
                {patient.gender} ({patient.dob})
              </p>
            </div>
            <div>
              <h3
                style={{
                  margin: 0,
                  color: "#cbd5e1",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Primary Contact Line
              </h3>
              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: "#f8fafc",
                }}
              >
                {patient.phone || "N/A"}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={handleDeletePatient}
                style={{
                  background: "#dc2626",
                  color: "white",
                  border: "1px solid rgba(255,255,255,0.25)",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                🗑️ Delete Patient File
              </button>
            </div>
          </div>

          {successMsg && (
            <div className="alert alert-success">✅ {successMsg}</div>
          )}
          {errorMsg && <div className="alert alert-error">❌ {errorMsg}</div>}

          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "30px" }}>
            <div className="panel-box">
              <h2
                style={{
                  margin: "0 0 20px 0",
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  color: "#0f172a",
                  borderBottom: "1px solid #f1f5f9",
                  paddingBottom: "12px",
                }}
              >
                📝 Log Clinical Encounter, Visit Billing &amp; Payment
              </h2>

              {latestVitals ? (
                <>
                  <div
                    className="vitals-banner-grid"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: "12px",
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      padding: "12px",
                      borderRadius: "8px",
                      marginBottom: "20px",
                    }}
                  >
                    <div
                      style={{
                        textAlign: "center",
                        borderRight: "1px dashed #bbf7d0",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.72rem",
                          textTransform: "uppercase",
                          color: "#166534",
                          fontWeight: 700,
                          display: "block",
                        }}
                      >
                        Blood Pressure
                      </label>
                      <div
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "#14532d",
                        }}
                      >
                        ❤️ {latestVitals.blood_pressure}{" "}
                        <span style={{ fontSize: "0.65rem", fontWeight: "normal" }}>
                          mmHg
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        textAlign: "center",
                        borderRight: "1px dashed #bbf7d0",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.72rem",
                          textTransform: "uppercase",
                          color: "#166534",
                          fontWeight: 700,
                          display: "block",
                        }}
                      >
                        Temperature
                      </label>
                      <div
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "#14532d",
                        }}
                      >
                        🌡️ {latestVitals.temperature}{" "}
                        <span style={{ fontSize: "0.65rem", fontWeight: "normal" }}>
                          °C
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        textAlign: "center",
                        borderRight: "1px dashed #bbf7d0",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.72rem",
                          textTransform: "uppercase",
                          color: "#166534",
                          fontWeight: 700,
                          display: "block",
                        }}
                      >
                        Pulse Rate
                      </label>
                      <div
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "#14532d",
                        }}
                      >
                        ⏱️ {latestVitals.pulse_rate}{" "}
                        <span style={{ fontSize: "0.65rem", fontWeight: "normal" }}>
                          BPM
                        </span>
                      </div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <label
                        style={{
                          fontSize: "0.72rem",
                          textTransform: "uppercase",
                          color: "#166534",
                          fontWeight: 700,
                          display: "block",
                        }}
                      >
                        Body Weight
                      </label>
                      <div
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "#14532d",
                        }}
                      >
                        ⚖️ {latestVitals.weight}{" "}
                        <span style={{ fontSize: "0.65rem", fontWeight: "normal" }}>
                          kg
                        </span>
                      </div>
                    </div>
                  </div>
                  <p
                    style={{
                      fontSize: "0.72rem",
                      color: "#64748b",
                      marginTop: "-15px",
                      marginBottom: "20px",
                      textAlign: "right",
                    }}
                  >
                    <i>Vitals recorded on: {latestVitals.recorded_at}</i>
                  </p>
                </>
              ) : (
                <div
                  style={{
                    background: "#fffbeb",
                    border: "1px solid #fde68a",
                    color: "#b45309",
                    padding: "10px",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    marginBottom: "20px",
                    textAlign: "center",
                  }}
                >
                  ⚠️ No triage metrics recorded for this session.
                </div>
              )}

              <form onSubmit={handleSubmitEncounter}>
                <label
                  htmlFor="symptoms"
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    fontSize: "0.85rem",
                    color: "#475569",
                  }}
                >
                  Subjective Visit Complaints / Symptoms
                </label>
                <textarea
                  id="symptoms"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="e.g., Patient reports severe throbbing headache with real-time onset at 10:30 AM..."
                  required
                  style={{
                    width: "100%",
                    padding: "11px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    marginBottom: "15px",
                    fontSize: "0.9rem",
                    background: "#f8fafc",
                    height: "90px",
                    resize: "none",
                  }}
                />

                <label
                  htmlFor="clinical_note"
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    fontSize: "0.85rem",
                    color: "#475569",
                  }}
                >
                  Clinical Observation Notes
                </label>
                <textarea
                  id="clinical_note"
                  value={clinicalNote}
                  onChange={(e) => setClinicalNote(e.target.value)}
                  placeholder="e.g., Physical examination findings..."
                  style={{
                    width: "100%",
                    padding: "11px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    marginBottom: "15px",
                    fontSize: "0.9rem",
                    background: "#f8fafc",
                    height: "90px",
                    resize: "none",
                  }}
                />

                <label
                  htmlFor="diagnosis_code"
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    fontSize: "0.85rem",
                    color: "#475569",
                  }}
                >
                  Diagnosis Code / Impression
                </label>
                <input
                  type="text"
                  id="diagnosis_code"
                  value={diagnosisCode}
                  onChange={(e) => setDiagnosisCode(e.target.value)}
                  placeholder="e.g., J02.9 (Acute Pharyngitis)"
                  required
                  style={{
                    width: "100%",
                    padding: "11px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    marginBottom: "15px",
                    fontSize: "0.9rem",
                    background: "#f8fafc",
                  }}
                />

                <div
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: "#076df1",
                    margin: "25px 0 15px 0",
                    borderBottom: "1px dashed #cbd5e1",
                    paddingBottom: "5px",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  💵 Visit Billing &amp; Payment Tracking
                </div>

                <div
                  className="payment-inputs"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "10px",
                  }}
                >
                  <div>
                    <label
                      htmlFor="total_amount"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Total Treatment Bill ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      id="total_amount"
                      value={totalAmount}
                      onChange={(e) => setTotalAmount(e.target.value)}
                      placeholder="0.00"
                      required
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
                        fontSize: "0.9rem",
                        background: "#f8fafc",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="amount_paid"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Amount Paid / Deposit ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      id="amount_paid"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      placeholder="0.00"
                      required
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
                        fontSize: "0.9rem",
                        background: "#f8fafc",
                      }}
                    />
                  </div>
                </div>

                <div
                  className="payment-inputs"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "10px",
                  }}
                >
                  <div>
                    <label
                      htmlFor="payment_method"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Payment Method
                    </label>
                    <select
                      id="payment_method"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
                        fontSize: "0.9rem",
                        background: "#f8fafc",
                      }}
                    >
                      <option value="Cash">Cash</option>
                      <option value="POS / Card">POS / Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Insurance">Insurance</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="payment_description"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Payment Description / Notes
                    </label>
                    <input
                      type="text"
                      id="payment_description"
                      value={paymentDescription}
                      onChange={(e) => setPaymentDescription(e.target.value)}
                      placeholder="e.g., Consultation & Lab fee deposit"
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
                        fontSize: "0.9rem",
                        background: "#f8fafc",
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: "#076df1",
                    margin: "25px 0 15px 0",
                    borderBottom: "1px dashed #cbd5e1",
                    paddingBottom: "5px",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  💊 Formulate Direct Medication Treatment (Rx)
                </div>

                <label
                  htmlFor="medication_name"
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    fontSize: "0.85rem",
                    color: "#475569",
                  }}
                >
                  Medication Name &amp; Strength
                </label>
                <input
                  type="text"
                  id="medication_name"
                  value={medicationName}
                  onChange={(e) => setMedicationName(e.target.value)}
                  placeholder="e.g., Tab Paracetamol 500mg"
                  style={{
                    width: "100%",
                    padding: "11px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    marginBottom: "15px",
                    fontSize: "0.9rem",
                    background: "#f8fafc",
                  }}
                />

                <div
                  className="inline-inputs"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "10px",
                  }}
                >
                  <div>
                    <label
                      htmlFor="dosage"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Dosage
                    </label>
                    <input
                      type="text"
                      id="dosage"
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      placeholder="e.g., 2 tablets"
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
                        fontSize: "0.9rem",
                        background: "#f8fafc",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="frequency"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Frequency
                    </label>
                    <input
                      type="text"
                      id="frequency"
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      placeholder="e.g., TDS"
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
                        fontSize: "0.9rem",
                        background: "#f8fafc",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="duration"
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "6px",
                        fontSize: "0.85rem",
                        color: "#475569",
                      }}
                    >
                      Duration
                    </label>
                    <input
                      type="text"
                      id="duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="e.g., 5 days"
                      style={{
                        width: "100%",
                        padding: "11px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginBottom: "15px",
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
                    background: "#076df1",
                    color: "white",
                    border: "none",
                    padding: "12px 20px",
                    borderRadius: "6px",
                    fontWeight: 600,
                    cursor: "pointer",
                    width: "100%",
                    fontSize: "1rem",
                    marginTop: "15px",
                  }}
                >
                  {submitting
                    ? "Saving..."
                    : "Commit Encounter & Payment to Case File"}
                </button>
              </form>
            </div>

            <div className="panel-box">
              <div
                style={{
                  borderBottom: "1px solid #f1f5f9",
                  paddingBottom: "12px",
                  marginBottom: "20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    color: "#0f172a",
                  }}
                >
                  📜 Real-Time Visit Complaints &amp; Payment History Timeline
                </h2>
                <span
                  style={{
                    background: "#e0f2fe",
                    color: "#0369a1",
                    padding: "4px 12px",
                    borderRadius: "20px",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                  }}
                >
                  Total Visits: {totalVisits}
                </span>
              </div>

              {history.length === 0 ? (
                <p
                  style={{
                    color: "#64748b",
                    textAlign: "center",
                    padding: "20px",
                  }}
                >
                  No real-time visit complaints or payment records logged on
                  file.
                </p>
              ) : (
                history.map((enc, idx) => {
                  const visitNumber = totalVisits - idx;
                  const balanceDue = enc.total_amount - enc.amount_paid;
                  const bInput = balanceInputs[enc.encounter_id] || {
                    amount: "",
                    method: "Cash",
                    desc: "",
                  };

                  return (
                    <div
                      key={enc.encounter_id}
                      style={{
                        borderLeft: "4px solid #076df1",
                        background: "#f8fafc",
                        padding: "15px",
                        borderRadius: "0 8px 8px 0",
                        marginBottom: "20px",
                        borderTop: "1px solid #f1f5f9",
                        borderRight: "1px solid #f1f5f9",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "#64748b",
                          marginBottom: "8px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                          }}
                        >
                          <span
                            style={{
                              background: "#076df1",
                              color: "white",
                              padding: "3px 10px",
                              borderRadius: "12px",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          >
                            Visit #{visitNumber}
                          </span>
                          <span>
                            <b>Attending Staff:</b> User #{enc.doctor_id}
                          </span>
                        </div>
                        <span>
                          🕒 Timestamp: <b>{enc.created_at}</b>
                        </span>
                      </div>

                      <div style={{ marginBottom: "8px" }}>
                        <strong>Impression / Diagnosis:</strong>{" "}
                        <span
                          style={{
                            display: "inline-block",
                            background: "#fee2e2",
                            color: "#ef4444",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                          }}
                        >
                          {enc.diagnosis_code}
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: "0.9rem",
                          marginBottom: "5px",
                          color: "#0f172a",
                          whiteSpace: "pre-line",
                        }}
                      >
                        <strong>Visit Complaints / Symptoms:</strong>{" "}
                        {enc.symptoms}
                      </div>

                      <div
                        style={{
                          fontSize: "0.9rem",
                          color: "#334155",
                          marginBottom: "10px",
                          whiteSpace: "pre-line",
                        }}
                      >
                        <strong>Clinical Notes:</strong>{" "}
                        {enc.clinical_note || "None"}
                      </div>

                      <div
                        style={{
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          padding: "12px",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          marginBottom: "10px",
                        }}
                      >
                        <div>
                          <b>Visit Billing:</b> Total Bill: $
                          {enc.total_amount.toFixed(2)} | Paid: $
                          {enc.amount_paid.toFixed(2)} | <b>Balance Due:</b>{" "}
                          <span
                            style={{
                              color: balanceDue > 0 ? "#dc2626" : "#10b981",
                            }}
                          >
                            ${balanceDue.toFixed(2)}
                          </span>
                        </div>
                        <div style={{ marginTop: "6px", color: "#475569" }}>
                          <b>Method:</b> {enc.payment_method || "N/A"} |{" "}
                          <b>Description:</b>{" "}
                          {enc.payment_description || "None"}
                        </div>

                        <div
                          style={{
                            marginTop: "8px",
                            paddingTop: "8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "8px",
                            borderTop: "1px dashed #e2e8f0",
                          }}
                        >
                          <div>
                            Status:{" "}
                            {enc.payment_status === "Paid" ? (
                              <span
                                style={{
                                  background: "#d1fae5",
                                  color: "#065f46",
                                  padding: "2px 8px",
                                  borderRadius: "4px",
                                  fontWeight: "bold",
                                }}
                              >
                                Fully Paid
                              </span>
                            ) : enc.payment_status === "Partial" ? (
                              <span
                                style={{
                                  background: "#fef3c7",
                                  color: "#92400e",
                                  padding: "2px 8px",
                                  borderRadius: "4px",
                                  fontWeight: "bold",
                                }}
                              >
                                Partial Deposit
                              </span>
                            ) : (
                              <span
                                style={{
                                  background: "#fee2e2",
                                  color: "#991b1b",
                                  padding: "2px 8px",
                                  borderRadius: "4px",
                                  fontWeight: "bold",
                                }}
                              >
                                Unpaid
                              </span>
                            )}
                          </div>

                          {balanceDue > 0 && (
                            <form
                              onSubmit={(e) =>
                                handlePayBalance(e, enc.encounter_id)
                              }
                              style={{
                                display: "inline-flex",
                                gap: "5px",
                                alignItems: "center",
                                margin: 0,
                                flexWrap: "wrap",
                              }}
                            >
                              <input
                                type="number"
                                step="0.01"
                                placeholder="Bal ($)"
                                required
                                value={bInput.amount}
                                onChange={(e) =>
                                  setBalanceInputs((prev) => ({
                                    ...prev,
                                    [enc.encounter_id]: {
                                      ...bInput,
                                      amount: e.target.value,
                                    },
                                  }))
                                }
                                style={{
                                  width: "75px",
                                  padding: "4px",
                                  fontSize: "0.8rem",
                                  border: "1px solid #cbd5e1",
                                  borderRadius: "4px",
                                }}
                              />
                              <select
                                value={bInput.method}
                                onChange={(e) =>
                                  setBalanceInputs((prev) => ({
                                    ...prev,
                                    [enc.encounter_id]: {
                                      ...bInput,
                                      method: e.target.value,
                                    },
                                  }))
                                }
                                style={{
                                  width: "100px",
                                  padding: "4px",
                                  fontSize: "0.8rem",
                                  border: "1px solid #cbd5e1",
                                  borderRadius: "4px",
                                }}
                              >
                                <option value="Cash">Cash</option>
                                <option value="POS / Card">POS / Card</option>
                                <option value="Bank Transfer">Transfer</option>
                                <option value="Insurance">Insurance</option>
                              </select>
                              <input
                                type="text"
                                placeholder="Note"
                                value={bInput.desc}
                                onChange={(e) =>
                                  setBalanceInputs((prev) => ({
                                    ...prev,
                                    [enc.encounter_id]: {
                                      ...bInput,
                                      desc: e.target.value,
                                    },
                                  }))
                                }
                                style={{
                                  width: "100px",
                                  padding: "4px",
                                  fontSize: "0.8rem",
                                  border: "1px solid #cbd5e1",
                                  borderRadius: "4px",
                                }}
                              />
                              <button
                                type="submit"
                                disabled={bInput.busy}
                                style={{
                                  background: "#10b981",
                                  color: "white",
                                  border: "none",
                                  padding: "5px 10px",
                                  borderRadius: "4px",
                                  fontSize: "0.75rem",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                }}
                              >
                                {bInput.busy ? "..." : "Clear"}
                              </button>
                            </form>
                          )}
                        </div>
                      </div>

                      {enc.meds.map((m) => {
                        const isCompleted =
                          m.rx_status.trim().toLowerCase() === "completed";
                        return (
                          <div
                            key={m.rx_id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              background: "#eff6ff",
                              border: "1px solid #bfdbfe",
                              borderRadius: "6px",
                              padding: "12px",
                              marginTop: "10px",
                              fontSize: "0.85rem",
                              color: "#1e40af",
                              gap: "10px",
                              flexWrap: "wrap",
                            }}
                          >
                            <div>
                              <b>💊 Rx Script:</b> {m.medication_name} —{" "}
                              {m.dosage} | {m.frequency} | {m.duration}
                              <br />
                              {isCompleted ? (
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "2px 8px",
                                    borderRadius: "12px",
                                    fontWeight: 700,
                                    fontSize: "0.72rem",
                                    textTransform: "uppercase",
                                    marginTop: "4px",
                                    background: "#d1fae5",
                                    color: "#065f46",
                                    border: "1px solid #a7f3d0",
                                  }}
                                >
                                  ✅ Dispensed by Pharmacy
                                </span>
                              ) : (
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "2px 8px",
                                    borderRadius: "12px",
                                    fontWeight: 700,
                                    fontSize: "0.72rem",
                                    textTransform: "uppercase",
                                    marginTop: "4px",
                                    background: "#fef3c7",
                                    color: "#92400e",
                                    border: "1px solid #fde68a",
                                  }}
                                >
                                  🕒 Pending Dispatch
                                </span>
                              )}
                            </div>

                            {isCompleted && (
                              <button
                                type="button"
                                onClick={() => handleClearOrder(m.rx_id)}
                                style={{
                                  background: "#ef4444",
                                  color: "white",
                                  border: "none",
                                  padding: "6px 12px",
                                  borderRadius: "4px",
                                  fontSize: "0.75rem",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                🗑️ Clear Order
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
