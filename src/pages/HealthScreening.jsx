
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Activity,
  Wind,
  HeartPulse,
  ChevronRight,
} from "lucide-react";

const diseases = [
  {
    title: "Asthma Screening",
    description:
      "Review wheezing, coughing, breathlessness, and other asthma-related symptoms.",
    icon: Wind,
    path: "/asthma",
  },
  {
    title: "COPD Screening",
    description:
      "Review respiratory symptoms and relevant risk factors associated with COPD.",
    icon: Activity,
    path: "/copd",
  },
  {
    title: "Pneumonia Screening",
    description:
      "Review symptoms that may indicate a need for medical assessment.",
    icon: HeartPulse,
    path: "/pneumonia",
  },
];

export default function HealthScreening() {
  return (
    <main className="screening-page">
      <header className="screening-header">
        <Link to="/dashboard" className="screening-back-link">
          <ArrowLeft size={18} />
          Patient Dashboard
        </Link>

        <p className="screening-eyebrow">RESPIRACARE / SCREENING</p>
        <h1>Health Screening</h1>
        <p>
          Select a respiratory condition to begin its screening assessment.
        </p>
      </header>

      <section className="screening-list">
        {diseases.map((disease) => {
          const Icon = disease.icon;

          return (
            <Link
              to={disease.path}
              className="screening-card"
              key={disease.path}
            >
              <div className="screening-icon">
                <Icon size={27} />
              </div>

              <div className="screening-card-content">
                <h2>{disease.title}</h2>
                <p>{disease.description}</p>
                <span>Start screening</span>
              </div>

              <ChevronRight className="screening-chevron" size={22} />
            </Link>
          );
        })}
      </section>

      <p className="screening-disclaimer">
        Screening results are informational and do not replace a medical
        diagnosis or advice from a qualified healthcare professional.
      </p>
    </main>
  );
}
