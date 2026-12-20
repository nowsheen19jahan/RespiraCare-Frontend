
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Wind,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  History,
} from "lucide-react";
import api from "../services/api";

const questions = [
  {
    name: "wheezing",
    label: "Wheezing",
    description: "Have you experienced wheezing or whistling while breathing?",
  },
  {
    name: "coughing",
    label: "Coughing",
    description: "Have you experienced frequent or recurring coughing?",
  },
  {
    name: "breathlessness",
    label: "Breathlessness",
    description: "Have you experienced shortness of breath?",
  },
  {
    name: "chest_tightness",
    label: "Chest tightness",
    description: "Have you experienced tightness or discomfort in your chest?",
  },
  {
    name: "night_symptoms",
    label: "Night-time symptoms",
    description: "Have respiratory symptoms disturbed your sleep?",
  },
  {
    name: "trigger_exposure",
    label: "Exposure to triggers",
    description: "Have dust, smoke, pollen, or similar triggers affected your breathing?",
  },
];

const initialAnswers = {
  wheezing: false,
  coughing: false,
  breathlessness: false,
  chest_tightness: false,
  night_symptoms: false,
  trigger_exposure: false,
};

export default function AsthmaScreening() {
  const [answers, setAnswers] = useState(initialAnswers);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(name, checked) {
    setAnswers((previous) => ({ ...previous, [name]: checked }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const response = await api.post("/asthma/screen", answers);
      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to submit your screening. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function startAgain() {
    setAnswers(initialAnswers);
    setResult(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="screening-page">
      <header className="screening-header">
        <Link to="/health-screening" className="screening-back-link">
          <ArrowLeft size={18} />
          All Health Screenings
        </Link>

        <p className="screening-eyebrow">RESPIRACARE / ASTHMA</p>
        <h1>Asthma Screening</h1>
        <p>
          Answer these questions about your respiratory symptoms. This
          preliminary assessment is intended to support awareness, not diagnose
          asthma.
        </p>
      </header>

      {!result ? (
        <form className="asthma-form" onSubmit={handleSubmit}>
          <div className="asthma-form-heading">
            <Wind size={23} />
            <div>
              <h2>Symptom questionnaire</h2>
              <p>Select Yes for every symptom that applies to you.</p>
            </div>
          </div>

          <div className="asthma-question-list">
            {questions.map((question) => (
              <label
                className="asthma-question"
                key={question.name}
              >
                <span className="asthma-question-text">
                  <strong>{question.label}</strong>
                  <span>{question.description}</span>
                </span>

                <input
                  type="checkbox"
                  checked={answers[question.name]}
                  onChange={(event) =>
                    handleChange(question.name, event.target.checked)
                  }
                />
              </label>
            ))}
          </div>

          {error && (
            <div className="asthma-error" role="alert">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="asthma-submit-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="spin" size={19} />
                Submitting...
              </>
            ) : (
              "Submit Screening"
            )}
          </button>

          <p className="asthma-form-note">
            Your answers will be submitted to RespiraCare for assessment.
          </p>
        </form>
      ) : (
        <section className="asthma-result-card" aria-live="polite">
          <CheckCircle2 size={35} color="#0f766e" />
          <h2>Screening Submitted</h2>
          <p>Your screening response was received by RespiraCare.</p>

          {result.risk_level != null && (
            <div className="asthma-result-detail">
              <span>Assessment level</span>
              <strong>{String(result.risk_level)}</strong>
            </div>
          )}

          {result.risk != null && (
            <div className="asthma-result-detail">
              <span>Risk</span>
              <strong>{String(result.risk)}</strong>
            </div>
          )}

          {result.score != null && (
            <div className="asthma-result-detail">
              <span>Score</span>
              <strong>{String(result.score)}</strong>
            </div>
          )}

          {result.message != null && (
            <p className="asthma-result-message">
              {String(result.message)}
            </p>
          )}

          <p className="asthma-disclaimer">
            This screening is not a diagnosis. Consult a qualified healthcare
            professional for evaluation and medical advice.
          </p>

          <div className="asthma-result-actions">
            <Link to="/history" className="asthma-secondary-button">
              <History size={18} />
              View History
            </Link>

            <button
              type="button"
              onClick={startAgain}
              className="asthma-submit-button"
            >
              Start Again
            </button>
          </div>
        </section>
      )}

      <p className="screening-disclaimer">
        If you have severe breathing difficulty, seek urgent medical care
        rather than relying on this screening.
      </p>
    </main>
  );
}
