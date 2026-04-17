import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AppointmentsDashboard from './pages/AppointmentsDashboard';
import PharmacyDashboard from './pages/PharmacyDashboard';
import DiagnosisDashboard from './pages/DiagnosisDashboard';
import BillingDashboard from './pages/BillingDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';
import PatientRegistrationPage from './pages/PatientRegistrationPage';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authUser, setAuthUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('authUser');
    if (user) setAuthUser(JSON.parse(user));
  }, []);

  const handleLogout = () => {
    setAuthUser(null);
    localStorage.removeItem('authUser');
  };

  // Protected Route Wrapper
  const Protected = ({ children }) => {
    if (!authUser) return <Navigate to="/login" replace />;
    return children;
  };

  return (
    <BrowserRouter>
      {authUser ? (
        <div className="flex min-h-screen bg-slate-950 font-sans">
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity"
              onClick={() => setSidebarOpen(false)}></div>
          )}
          <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} handleLogout={handleLogout} authUser={authUser} />
          <div className="flex-1 flex flex-col min-h-screen w-full relative">
            <Navbar toggleSidebar={() => setSidebarOpen(true)} authUser={authUser} />
            <main className="flex-1 p-6">
              <Routes>
                <Route path="/" element={<PatientDashboard />} />
                <Route path="/doctor" element={<DoctorDashboard />} />
                <Route path="/appointments" element={<AppointmentsDashboard />} />
                <Route path="/pharmacy" element={<PharmacyDashboard />} />
                <Route path="/diagnosis" element={<DiagnosisDashboard />} />
                <Route path="/billing" element={<BillingDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<LoginPage setAuthUser={setAuthUser} />} />
          <Route path="/register" element={<PatientRegistrationPage />} />
          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
