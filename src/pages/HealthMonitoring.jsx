
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Activity, Save, LoaderCircle } from "lucide-react";
import api from "../services/api";

const initialForm = {
  symptoms: "",
  symptom_severity: "",
  oxygen_saturation: "",
  heart_rate: "",
  temperature_c: "",
  peak_flow: "",
  notes: "",
};

function HealthMonitoring() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadRecords() {
    try {
      const response = await api.get("/patient/monitoring");
      setRecords(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        navigate("/login");
      } else {
        setError("Could not load monitoring history.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const numericFields = [
      "oxygen_saturation",
      "heart_rate",
      "temperature_c",
      "peak_flow",
    ];

    const payload = { ...form };

    numericFields.forEach((field) => {
      payload[field] =
        form[field] === "" ? null : Number(form[field]);
    });

    try {
      await api.post("/patient/monitoring", payload);
      setForm(initialForm);
      setMessage("Monitoring record saved successfully.");
      await loadRecords();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Could not save the record. Please check your entries."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="monitoring-page">
      <button
        className="profile-back-button"
        type="button"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <header className="monitoring-heading">
        <Activity size={30} />
        <div>
          <h1>Health Monitoring</h1>
          <p>Record symptoms and measurements to track changes over time.</p>
        </div>
      </header>

      {message && <div className="profile-success">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      <section className="monitoring-card">
        <h2>New Monitoring Record</h2>
        <p className="monitoring-note">
          Enter measurements only when available. This log is not a diagnosis
          and does not replace medical advice.
        </p>

        <form onSubmit={handleSubmit}>
          <label>
            Symptoms
            <textarea
              name="symptoms"
              rows={3}
              value={form.symptoms}
              onChange={handleChange}
              placeholder="e.g. cough, wheezing, breathlessness"
            />
          </label>

          <label>
            Symptom Severity
            <select
              name="symptom_severity"
              value={form.symptom_severity}
              onChange={handleChange}
            >
              <option value="">Not specified</option>
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
          </label>

          <div className="monitoring-fields">
            <label>
              Oxygen Saturation (%)
              <input
                type="number"
                name="oxygen_saturation"
                min="0"
                max="100"
                value={form.oxygen_saturation}
                onChange={handleChange}
                placeholder="e.g. 98"
              />
            </label>

            <label>
              Heart Rate (bpm)
              <input
                type="number"
                name="heart_rate"
                min="0"
                max="300"
                value={form.heart_rate}
                onChange={handleChange}
                placeholder="e.g. 75"
              />
            </label>

            <label>
              Temperature (°C)
              <input
                type="number"
                name="temperature_c"
                min="25"
                max="45"
                step="0.1"
                value={form.temperature_c}
                onChange={handleChange}
                placeholder="e.g. 36.8"
              />
            </label>

            <label>
              Peak Flow (L/min)
              <input
                type="number"
                name="peak_flow"
                min="0"
                max="1000"
                value={form.peak_flow}
                onChange={handleChange}
                placeholder="If measured"
              />
            </label>
          </div>

          <label>
            Additional Notes
            <textarea
              name="notes"
              rows={2}
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional notes"
            />
          </label>

          <button
            className="primary-button monitoring-save-button"
            type="submit"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle className="profile-spinner" size={18} />
            ) : (
              <Save size={18} />
            )}
            {saving ? "Saving..." : "Save Record"}
          </button>
        </form>
      </section>

      <section className="monitoring-history">
        <h2>Previous Records</h2>

        {loading ? (
          <p>Loading records...</p>
        ) : records.length === 0 ? (
          <p className="monitoring-empty">
            No monitoring records yet. Your saved records will appear here.
          </p>
        ) : (
          records.map((record) => (
            <article className="monitoring-record" key={record.id}>
              <div className="monitoring-record-header">
                <strong>
                  {new Date(record.recorded_at + "Z").toLocaleString()}
                </strong>
                {record.symptom_severity && (
                  <span>{record.symptom_severity}</span>
                )}
              </div>

              {record.symptoms && <p><b>Symptoms:</b> {record.symptoms}</p>}

              <div className="monitoring-measurements">
                {record.oxygen_saturation != null && (
                  <span>SpO₂: {record.oxygen_saturation}%</span>
                )}
                {record.heart_rate != null && (
                  <span>Heart rate: {record.heart_rate} bpm</span>
                )}
                {record.temperature_c != null && (
                  <span>Temperature: {record.temperature_c} °C</span>
                )}
                {record.peak_flow != null && (
                  <span>Peak flow: {record.peak_flow} L/min</span>
                )}
              </div>

              {record.notes && <p><b>Notes:</b> {record.notes}</p>}
            </article>
          ))
        )}
      </section>
    </main>
  );
}

export default HealthMonitoring;
    