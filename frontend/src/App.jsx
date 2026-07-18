import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Portfolio from './pages/Portfolio';
import CertificateDetails from './pages/CertificateDetails';
import Verify from './pages/Verify';
import Settings from './pages/Settings';
import CareerAdvisor from './pages/CareerAdvisor';
import AdminDashboard from './pages/AdminDashboard';
import InstitutionDashboard from './pages/InstitutionDashboard';
import HODDashboard from './pages/HODDashboard';
import MentorDashboard from './pages/MentorDashboard';
import OrganizationDashboard from './pages/OrganizationDashboard';

import Navbar from './components/Navbar';
import ThemeToggle from './components/ThemeToggle';
import ChatBot from './components/ChatBot';
import { Toaster } from 'react-hot-toast';
import { auth } from './firebase/firebase';
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase/firebase';

const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    return auth.onAuthStateChanged(async (u) => {
      if (u) {
        setUser(u);
        const userDoc = await getDoc(doc(db, 'users', u.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role || 'student');
        } else {
          setRole('student');
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  
  // Special case for super admin
  if (user.email === 'admin@certihub.com') return children;

  return allowedRoles.includes(role) ? children : <Navigate to="/dashboard" />;
};

// Placeholder for missing dashboards
const Placeholder = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[80vh] text-slate-400">
    <h1 className="text-2xl font-black">{title} Dashboard Coming Soon</h1>
    <p>We are finalizing this workspace for your role.</p>
  </div>
);

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[var(--app-bg)] text-slate-950 transition-colors duration-300 dark:text-slate-100">
        <Navbar />
        <ThemeToggle />
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <ChatBot />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<RoleProtectedRoute allowedRoles={['student']}><Dashboard /></RoleProtectedRoute>} />
            <Route path="/institution" element={<RoleProtectedRoute allowedRoles={['institution']}><InstitutionDashboard /></RoleProtectedRoute>} />
            <Route path="/hod" element={<RoleProtectedRoute allowedRoles={['hod']}><HODDashboard /></RoleProtectedRoute>} />
            <Route path="/mentor" element={<RoleProtectedRoute allowedRoles={['mentor']}><MentorDashboard /></RoleProtectedRoute>} />
            <Route path="/organization" element={<RoleProtectedRoute allowedRoles={['org_admin']}><OrganizationDashboard /></RoleProtectedRoute>} />
            <Route path="/employee" element={<RoleProtectedRoute allowedRoles={['employee']}><Placeholder title="Employee" /></RoleProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/user/:username" element={<Portfolio />} />
            <Route path="/certificate/:id" element={<CertificateDetails />} />
            <Route path="/verify/:id" element={<Verify />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/advisor" element={<CareerAdvisor />} />
            <Route path="/admin" element={<RoleProtectedRoute allowedRoles={['admin']}><AdminDashboard /></RoleProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
