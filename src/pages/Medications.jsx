
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Pill, RefreshCw, PlusCircle } from "lucide-react";
import api from "../services/api";

const initialForm = {
  patient_id: "",
  condition: "Asthma",
  medication_name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
  start_date: "",
  end_date: "",
};

function formatDate(value) {
  if (!value) return "Not specified";
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString();
}

export default function Medications() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isDoctor = user?.role === "doctor";

  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [patientId, setPatientId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleAuthError = useCallback((err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
      return true;
    }
    return false;
  }, [navigate]);

  const loadPrescriptions = useCallback(async (id = "") => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = isDoctor
        ? id
          ? await api.get(`/prescriptions/patients/${id}`)
          : { data: [] }
        : await api.get("/prescriptions/my");

      setRecords(response.data);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.response?.data?.detail || "Could not load prescriptions.");
      }
    } finally {
      setLoading(false);
    }
  }, [handleAuthError, isDoctor]);

  useEffect(() => {
    if (!user || !["patient", "doctor"].includes(user.role)) {
      navigate("/login", { replace: true });
      return;
    }
    loadPrescriptions("");
  }, [user?.role, navigate, loadPrescriptions]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitPrescription(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.patient_id || Number(form.patient_id) <= 0) {
      setError("Enter a valid patient ID.");
      return;
    }

    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        patient_id: Number(form.patient_id),
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      };

      await api.post("/prescriptions", payload);
      setPatientId(String(form.patient_id));
      setForm({ ...initialForm, patient_id: String(form.patient_id) });
      setMessage("Prescription recorded successfully.");
      await loadPrescriptions(String(form.patient_id));
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.response?.data?.detail || "Could not save prescription.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id, status) {
    setError("");
    setMessage("");

    try {
      await api.patch(`/prescriptions/${id}/status`, null, {
        params: { status },
      });
      setMessage("Prescription status updated.");
      await loadPrescriptions(patientId);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.response?.data?.detail || "Could not update status.");
      }
    }
  }

  return (
    <main className="medications-page">
      <header className="medications-header">
        <button className="medications-back" onClick={() => navigate("/dashboard")}>
          <ArrowLeft size={18} /> Dashboard
        </button>
        <div className="medications-title">
          <span className="medications-title-icon"><Pill size={25} /></span>
          <div>
            <h1>Medications &amp; Prescriptions</h1>
            <p>
              {isDoctor
                ? "Record and review prescriptions for your patients."
                : "View medication instructions recorded by your doctor."}
            </p>
          </div>
        </div>
      </header>

      {error && <div className="medications-alert error" role="alert">{error}</div>}
      {message && <div className="medications-alert success" role="status">{message}</div>}

      {isDoctor && (
        <section className="medications-panel">
          <h2><PlusCircle size={20} /> Record a prescription</h2>
          <form className="medications-form" onSubmit={submitPrescription}>
            <label>
              Patient ID *
              <input
                type="number"
                name="patient_id"
                min="1"
                value={form.patient_id}
                onChange={updateField}
                required
              />
            </label>

            <label>
              Condition *
              <select name="condition" value={form.condition} onChange={updateField} required>
                <option>Asthma</option>
                <option>COPD</option>
                <option>Pneumonia</option>
                <option>Other respiratory condition</option>
              </select>
            </label>

            <label>
              Medication name *
              <input name="medication_name" value={form.medication_name} onChange={updateField} maxLength="200" required />
            </label>

            <label>
              Dosage *
              <input name="dosage" value={form.dosage} onChange={updateField} maxLength="100" placeholder="As prescribed" required />
            </label>

            <label>
              Frequency *
              <input name="frequency" value={form.frequency} onChange={updateField} maxLength="100" placeholder="As prescribed" required />
            </label>

            <label>
              Duration *
              <input name="duration" value={form.duration} onChange={updateField} maxLength="100" placeholder="As prescribed" required />
            </label>

            <label>
              Start date
              <input type="date" name="start_date" value={form.start_date} onChange={updateField} />
            </label>

            <label>
              End date
              <input type="date" name="end_date" value={form.end_date} onChange={updateField} min={form.start_date || undefined} />
            </label>

            <label className="medications-full-width">
              Instructions
              <textarea name="instructions" value={form.instructions} onChange={updateField} rows="3" placeholder="Doctor's instructions for the patient" />
            </label>

            <button className="medications-submit" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save prescription"}
            </button>
          </form>
          <p className="medications-note">
            Enter the patient ID from the registered patient account. Only record medication details based on the doctor's clinical decision.
          </p>
        </section>
      )}

      {isDoctor && (
        <section className="medications-panel">
          <h2>Find patient prescriptions</h2>
          <form
            className="medications-search"
            onSubmit={(event) => {
              event.preventDefault();
              loadPrescriptions(patientId);
            }}
          >
            <label>
              Patient ID
              <input
                type="number"
                min="1"
                value={patientId}
                onChange={(event) => setPatientId(event.target.value)}
                required
              />
            </label>
            <button className="medications-submit" type="submit">
              Load prescriptions
            </button>
          </form>
        </section>
      )}

      <section className="medications-panel">
        <div className="medications-list-heading">
          <h2>{isDoctor ? "Patient prescriptions" : "Your prescriptions"}</h2>
          <button className="medications-refresh" onClick={() => loadPrescriptions()} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {loading ? (
          <p className="medications-empty">Loading prescriptions...</p>
        ) : records.length === 0 ? (
          <p className="medications-empty">
            {isDoctor && !patientId
              ? "Enter a patient ID to view their prescriptions."
              : "No prescriptions have been recorded yet."}
          </p>
        ) : (
          <div className="prescription-list">
            {records.map((record) => (
              <article className="prescription-card" key={record.id}>
                <div className="prescription-card-heading">
                  <div>
                    <h3>{record.medication_name}</h3>
                    <p>{record.condition} · Prescription #{record.id}</p>
                  </div>
                  <span className={`prescription-status status-${record.status}`}>
                    {record.status}
                  </span>
                </div>

                <div className="prescription-details">
                  <p><strong>Dosage:</strong> {record.dosage}</p>
                  <p><strong>Frequency:</strong> {record.frequency}</p>
                  <p><strong>Duration:</strong> {record.duration}</p>
                  <p><strong>Start:</strong> {formatDate(record.start_date)}</p>
                  <p><strong>End:</strong> {formatDate(record.end_date)}</p>
                  {isDoctor && <p><strong>Patient ID:</strong> {record.patient_id}</p>}
                  {record.instructions && (
                    <p className="prescription-instructions">
                      <strong>Instructions:</strong> {record.instructions}
                    </p>
                  )}
                </div>

                {isDoctor && (
                  <div className="prescription-actions">
                    {record.status !== "completed" && (
                      <button onClick={() => updateStatus(record.id, "completed")}>
                        Mark completed
                      </button>
                    )}
                    {record.status !== "discontinued" && (
                      <button onClick={() => updateStatus(record.id, "discontinued")}>
                        Discontinue
                      </button>
                    )}
                    {record.status !== "active" && (
                      <button onClick={() => updateStatus(record.id, "active")}>
                        Mark active
                      </button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="medications-disclaimer">
        This page displays records entered by a doctor. Do not start, stop, or change medication based only on this page; consult your treating clinician.
      </p>
    </main>
  );
}
