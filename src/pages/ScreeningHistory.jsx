
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  History,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
  ClipboardList,
} from "lucide-react";
import api from "../services/api";

function getScreenings(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.screenings)) return data.screenings;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function formatDate(value) {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ScreeningHistory() {
  const [screenings, setScreenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchHistory() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/asthma/my-screenings");
      setScreenings(getScreenings(response.data));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your screening history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <main className="screening-page">
      <header className="screening-header">
        <Link to="/dashboard" className="screening-back-link">
          <ArrowLeft size={18} />
          Patient Dashboard
        </Link>

        <p className="screening-eyebrow">RESPIRACARE / RECORDS</p>
        <h1>Screening History</h1>
        <p>
          Review your previously saved asthma screening assessments.
        </p>
      </header>

      <section className="history-panel">
        <div className="history-panel-heading">
          <div className="history-heading-icon">
            <History size={23} />
          </div>

          <div>
            <h2>Asthma Assessments</h2>
            <p>Your saved screening records</p>
          </div>

          <button
            type="button"
            className="history-refresh-button"
            onClick={fetchHistory}
            disabled={loading}
            aria-label="Refresh screening history"
            title="Refresh"
          >
            {loading ? (
              <LoaderCircle className="spin" size={19} />
            ) : (
              <RefreshCw size={19} />
            )}
          </button>
        </div>

        {loading ? (
          <div className="history-state">
            <LoaderCircle className="spin" size={25} />
            <p>Loading your screening history...</p>
          </div>
        ) : error ? (
          <div className="history-state history-error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button
              type="button"
              className="asthma-secondary-button"
              onClick={fetchHistory}
            >
              Try Again
            </button>
          </div>
        ) : screenings.length === 0 ? (
          <div className="history-state">
            <ClipboardList size={36} />
            <h3>No screenings yet</h3>
            <p>
              Your saved asthma screening assessments will appear here after
              you complete one.
            </p>
            <Link
              to="/asthma"
              className="asthma-submit-button history-start-link"
            >
              Start Asthma Screening
            </Link>
          </div>
        ) : (
          <div className="history-list">
            {screenings.map((item, index) => {
              const date =
                item.created_at ??
                item.screened_at ??
                item.created_on ??
                item.date;

              const risk =
                item.risk_level ??
                item.risk ??
                item.result ??
                item.assessment;

              const score = item.score;

              return (
                <article
                  className="history-record"
                  key={item.id ?? item.screening_id ?? `${date}-${index}`}
                >
                  <div className="history-record-icon">
                    <ClipboardList size={22} />
                  </div>

                  <div className="history-record-content">
                    <h3>Asthma Screening</h3>
                    <p>{formatDate(date)}</p>

                    {risk != null && (
                      <p className="history-record-result">
                        Assessment: {String(risk)}
                      </p>
                    )}

                    {score != null && (
                      <p className="history-record-score">
                        Score: {String(score)}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <p className="screening-disclaimer">
        Historical screening results are informational and do not replace
        medical diagnosis or advice from a qualified healthcare professional.
      </p>
    </main>
  );
}
