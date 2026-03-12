import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import PatientDashboard from './components/Patient/PatientDashboard';
import DoctorDashboard from './components/Doctor/DoctorDashboard';
import MedicalRecords from './components/Records/MedicalRecords';
import RecordDetail from './components/Records/RecordDetail';
import HealthCard from './components/Patient/HealthCard';
import AddRecord from './components/Doctor/AddRecord';
import PatientSearch from './components/Doctor/PatientSearch';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

// Main App Component
const AppContent = () => {
  const { user } = useAuth();

  return (
    <div className="App">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              {user?.role === 'patient' ? <PatientDashboard /> : <DoctorDashboard />}
            </ProtectedRoute>
          } />
          
          <Route path="/records" element={
            <ProtectedRoute>
              <MedicalRecords />
            </ProtectedRoute>
          } />
          
          <Route path="/records/:id" element={
            <ProtectedRoute>
              <RecordDetail />
            </ProtectedRoute>
          } />
          
          <Route path="/health-card" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <HealthCard />
            </ProtectedRoute>
          } />
          
          <Route path="/add-record" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <AddRecord />
            </ProtectedRoute>
          } />
          
          <Route path="/patient-search" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <PatientSearch />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
