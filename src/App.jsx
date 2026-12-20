import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import HealthScreening from "./pages/HealthScreening";
import AsthmaScreening from "./pages/AsthmaScreening";
import ScreeningHistory from "./pages/ScreeningHistory";
import HealthMonitoring from "./pages/HealthMonitoring";
import Medications from "./pages/Medications";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/health-screening" element={<HealthScreening />}/>
      <Route path="/asthma" element={<AsthmaScreening />} />
      <Route path="/history" element={<ScreeningHistory />} />    
      <Route path="/monitoring" element={<HealthMonitoring />} />
      <Route path="/medications" element={<Medications />} />
      
    </Routes>
  );
}

export default App;
