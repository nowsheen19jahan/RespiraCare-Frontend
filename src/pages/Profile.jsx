
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, LoaderCircle } from "lucide-react";
import api from "../services/api";

function Profile() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    date_of_birth: "",
    phone: "",
    gender: "",
    height_cm: "",
    weight_kg: "",
    blood_group: "",
    respiratory_history: "",
    allergies: "",
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get("/patient/profile");
        const data = response.data;

        setForm({
          date_of_birth: data.date_of_birth || "",
          phone: data.phone || "",
          gender: data.gender || "",
          height_cm: data.height_cm ?? "",
          weight_kg: data.weight_kg ?? "",
          blood_group: data.blood_group || "",
          respiratory_history: data.respiratory_history || "",
          allergies: data.allergies || "",
        });
      } catch (err) {
        if (err.response?.status === 404) {
          // A new patient has not saved a profile yet.
        } else if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          navigate("/login");
        } else if (err.response?.status === 403) {
          setError("This profile is available to patient accounts only.");
        } else {
          setError("Unable to load your profile. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        date_of_birth: form.date_of_birth || null,
        height_cm: form.height_cm === "" ? null : Number(form.height_cm),
        weight_kg: form.weight_kg === "" ? null : Number(form.weight_kg),
      };

      await api.put("/patient/profile", payload);
      setMessage("Profile saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to save your profile. Please check your entries."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="dashboard-message">Loading your profile...</div>;
  }

  return (
    <main className="profile-page">
      <button
        type="button"
        className="profile-back-button"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <section className="profile-form-card">
        <h1>My Patient Profile</h1>
        <p className="profile-description">
          Maintain your personal and relevant respiratory health information.
          Fields are optional unless otherwise specified.
        </p>

        {message && <div className="profile-success">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <h2>Personal Information</h2>

          <div className="profile-fields">
            <label>
              Date of Birth
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
              />
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                name="phone"
                maxLength={20}
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </label>

            <label>
              Gender (optional)
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>
          </div>

          <h2>Health Information</h2>

          <div className="profile-fields">
            <label>
              Height (cm)
              <input
                type="number"
                name="height_cm"
                min="1"
                max="300"
                step="0.1"
                value={form.height_cm}
                onChange={handleChange}
                placeholder="e.g. 165"
              />
            </label>

            <label>
              Weight (kg)
              <input
                type="number"
                name="weight_kg"
                min="0.1"
                max="500"
                step="0.1"
                value={form.weight_kg}
                onChange={handleChange}
                placeholder="e.g. 55"
              />
            </label>

            <label>
              Blood Group (optional)
              <select
                name="blood_group"
                value={form.blood_group}
                onChange={handleChange}
              >
                <option value="">Not specified</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                  (group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>

          <label className="profile-full-field">
            Respiratory or Relevant Medical History
            <textarea
              name="respiratory_history"
              rows={3}
              value={form.respiratory_history}
              onChange={handleChange}
              placeholder="Optional: relevant history or existing conditions"
            />
          </label>

          <label className="profile-full-field">
            Known Allergies
            <textarea
              name="allergies"
              rows={2}
              value={form.allergies}
              onChange={handleChange}
              placeholder="Optional: list known allergies"
            />
          </label>

          <button
            type="submit"
            className="primary-button profile-save-button"
            disabled={saving}
          >
            {saving ? (
              <>
                <LoaderCircle size={18} className="profile-spinner" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Profile
              </>
            )}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Profile;
