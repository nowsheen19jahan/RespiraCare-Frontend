import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileHeart,
  HeartPulse,
  History,
  LoaderCircle,
  LogOut,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserRound,
  UsersRound,
  Wind,
} from "lucide-react";
import api from "../services/api";
import "./Dashboard.css";

const patientFeatures = [
  {
    title: "Health Screening",
    description: "Complete respiratory screening questionnaires for asthma, COPD, and pneumonia.",
    detail: "Screening tools",
    icon: ClipboardCheck,
    path: "/health-screening",
    available: true,
    featured: true,
  },
  {
    title: "Screening History",
    description: "Review your previously saved screening assessments and risk results.",
    detail: "Your assessment records",
    icon: History,
    path: "/history",
    available: true,
  },
  {
    title: "Health Monitoring",
    description: "Record symptoms and measurements to keep a personal health log.",
    detail: "Daily health log",
    icon: Activity,
    path: "/monitoring",
    available: true,
  },
  {
    title: "Medications & Prescriptions",
    description: "View prescription details and instructions recorded by your doctor.",
    detail: "Doctor-recorded information",
    icon: Pill,
    path: "/medications",
    available: true,
  },
  {
    title: "Appointments & Follow-ups",
    description: "Keep track of planned follow-ups and previous visits in one place.",
    detail: "Not available yet",
    icon: CalendarClock,
    path: "/follow-ups",
    available: false,
  },
  {
    title: "Medical History",
    description: "Keep relevant respiratory history and health details organized.",
    detail: "Not available yet",
    icon: FileHeart,
    path: "/medical-history",
    available: false,
  },
];

const doctorFeatures = [
  {
    title: "Patient Reviews",
    description: "Open patient records and review available screening assessments.",
    detail: "Patient workspace",
    icon: UsersRound,
    path: "/doctor/patients",
    available: true,
    featured: true,
  },
  {
    title: "Prescriptions",
    description: "Record and review prescription information for patient care.",
    detail: "Prescription workspace",
    icon: Pill,
    path: "/medications",
    available: true,
  },
  {
    title: "Doctor Profile",
    description: "Manage your professional details and profile information.",
    detail: "Professional account",
    icon: Stethoscope,
    path: "/doctor/profile",
    available: true,
  },
  {
    title: "Monitoring Reviews",
    description: "Review patient-reported symptoms and health measurements.",
    detail: "Not available yet",
    icon: Activity,
    path: "/doctor/monitoring",
    available: false,
  },
  {
    title: "Follow-up Management",
    description: "Organize follow-up plans and review due appointments.",
    detail: "Not available yet",
    icon: CalendarClock,
    path: "/doctor/follow-ups",
    available: false,
  },
  {
    title: "Screening Analytics",
    description: "Explore aggregate screening trends when analytics are implemented.",
    detail: "Not available yet",
    icon: BarChart3,
    path: "/doctor/analytics",
    available: false,
  },
];

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";
}

function FeatureCard({ feature, onOpen }) {
  const Icon = feature.icon;

  return (
    <button
      type="button"
      className={`rc-feature-card ${feature.featured ? "rc-feature-card-featured" : ""} ${!feature.available ? "rc-feature-card-disabled" : ""}`}
      onClick={() => feature.available && onOpen(feature.path)}
      disabled={!feature.available}
      aria-label={`${feature.title}${feature.available ? ", open section" : ", coming soon"}`}
    >
      <span className="rc-feature-icon"><Icon size={22} strokeWidth={1.9} /></span>
      <span className="rc-feature-copy">
        <span className="rc-feature-title">{feature.title}</span>
        <span className="rc-feature-description">{feature.description}</span>
      </span>
      <span className="rc-feature-footer">
        <span className={`rc-feature-detail ${!feature.available ? "rc-muted-detail" : ""}`}>
          {feature.available ? feature.detail : "Coming soon"}
        </span>
        {feature.available ? <ArrowRight size={17} /> : <span className="rc-coming-pill">Planned</span>}
      </span>
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchUser() {
      try {
        const response = await api.get("/auth/me");
        if (!active) return;

        const account = response.data;
        if (!account || !["patient", "doctor"].includes(account.role)) {
          setError("Your account role could not be verified. Please sign in again.");
          return;
        }
        setUser(account);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
        } else {
          setError("We couldn’t load your dashboard. Check your connection and try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchUser();
    return () => { active = false; };
  }, [navigate]);

  const isPatient = user?.role === "patient";
  const profilePath = isPatient ? "/profile" : "/doctor/profile";
  const features = isPatient ? patientFeatures : doctorFeatures;
  const initials = useMemo(() => getInitials(user?.name), [user?.name]);

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <main className="rc-dashboard-state" aria-live="polite">
        <span className="rc-state-mark"><LoaderCircle className="rc-spin" size={26} /></span>
        <h1>Preparing your workspace</h1>
        <p>Securely loading your RespiraCare account…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="rc-dashboard-state" role="alert">
        <span className="rc-state-mark rc-state-mark-error"><ShieldCheck size={25} /></span>
        <h1>Dashboard unavailable</h1>
        <p>{error}</p>
        <button className="rc-primary-button" onClick={() => window.location.reload()}>Try again</button>
      </main>
    );
  }

  if (!user) return null;

  return (
    <div className={`rc-dashboard ${isPatient ? "rc-patient-dashboard" : "rc-doctor-dashboard"}`}>
      <header className="rc-topbar">
        <button className="rc-brand" type="button" onClick={() => navigate("/dashboard")} aria-label="RespiraCare dashboard">
          <span className="rc-brand-symbol"><HeartPulse size={23} strokeWidth={2.2} /></span>
          <span className="rc-brand-name">Respira<span>Care</span><small>RESPIRATORY HEALTH PORTAL</small></span>
        </button>

        <div className="rc-topbar-right">
          <span className="rc-secure-label"><ShieldCheck size={15} /> Secure workspace</span>
          <button className="rc-account-button" type="button" onClick={() => navigate(profilePath)} aria-label="Open my profile" title={isPatient ? "Patient profile" : "Doctor profile"}>
            <span className="rc-avatar">{initials}</span>
            <span className="rc-account-text"><strong>{user.name}</strong><small>{isPatient ? "Patient account" : "Doctor account"}</small></span>
            <ChevronRight size={16} />
          </button>
          <button className="rc-logout-button" type="button" onClick={handleLogout}><LogOut size={17} /><span>Sign out</span></button>
        </div>
      </header>

      <main className="rc-dashboard-main">
        <section className="rc-hero">
          <div className="rc-hero-content">
            <div className="rc-eyebrow"><span className="rc-eyebrow-dot" /> {isPatient ? "YOUR PERSONAL HEALTHSPACE" : "CLINICAL WORKSPACE"}</div>
            <h1>{isPatient ? <>Your respiratory health,<br /><span>all in one place.</span></> : <>Support better care<br /><span>with organized records.</span></>}</h1>
            <p>{isPatient
              ? "Access screening tools, keep track of symptoms, and find your recorded health information in one secure place."
              : "Review patient records, access available screening information, and manage prescription records from your workspace."}</p>
            <div className="rc-hero-actions">
              <button className="rc-primary-button" type="button" onClick={() => navigate(isPatient ? "/health-screening" : "/doctor/patients")}>
                {isPatient ? <><ClipboardCheck size={18} /> Start a screening</> : <><UsersRound size={18} /> Open patient reviews</>}
                <ArrowRight size={17} />
              </button>
              <span className="rc-role-note"><CheckCircle2 size={16} /> Signed in as {isPatient ? "Patient" : "Doctor"}</span>
            </div>
          </div>
          <div className="rc-hero-art" aria-hidden="true">
            <div className="rc-orbit rc-orbit-one" />
            <div className="rc-orbit rc-orbit-two" />
            <div className="rc-hero-medallion"><HeartPulse size={61} strokeWidth={1.5} /></div>
            <span className="rc-floating-icon rc-floating-icon-one"><Activity size={22} /></span>
            <span className="rc-floating-icon rc-floating-icon-two"><Wind size={23} /></span>
            <span className="rc-floating-caption">RESPIRATORY<br />WELLNESS</span>
          </div>
        </section>

        <section className="rc-section" aria-labelledby="workspace-heading">
          <div className="rc-section-heading">
            <div>
              <p className="rc-section-kicker">YOUR WORKSPACE</p>
              <h2 id="workspace-heading">{isPatient ? "Health centre" : "Doctor workspace"}</h2>
              <p>{isPatient
                ? "Choose a service to view or manage your health information."
                : "Choose a tool to review available patient information and records."}</p>
            </div>
            <span className="rc-section-count">{features.filter((item) => item.available).length} available <span>·</span> {features.length} sections</span>
          </div>

          <div className="rc-feature-grid">
            {features.map((feature) => <FeatureCard key={feature.title} feature={feature} onOpen={navigate} />)}
          </div>
        </section>

        <section className="rc-account-panel">
          <div className="rc-account-panel-icon"><UserRound size={24} /></div>
          <div className="rc-account-panel-copy">
            <span className="rc-panel-kicker">ACCOUNT DETAILS</span>
            <h2>{isPatient ? "Your patient profile" : "Your doctor profile"}</h2>
            <p>{user.email}</p>
            <span className="rc-role-chip"><span /> {isPatient ? "Patient account" : "Doctor account"}</span>
          </div>
          <button className="rc-outline-button" type="button" onClick={() => navigate(profilePath)}>
            Manage profile <ArrowRight size={17} />
          </button>
        </section>

        <footer className="rc-dashboard-footer">
          <div className="rc-footer-brand"><HeartPulse size={18} /><span>RespiraCare</span></div>
          <p>{isPatient
            ? "Screening results are informational and do not replace a medical diagnosis or professional advice. Seek urgent medical care for severe or rapidly worsening symptoms."
            : "RespiraCare supports screening and record review; it does not replace clinical judgment. Verify information and make care decisions using professional assessment."}</p>
          <span className="rc-footer-tag"><ShieldCheck size={15} /> Privacy-conscious care</span>
        </footer>
      </main>
    </div>
  );
}
