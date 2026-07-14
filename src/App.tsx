import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

// Components
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { DonorDashboard } from './pages/DonorDashboard';
import { SearchDonor } from './pages/SearchDonor';
import { BloodRequestForm } from './pages/BloodRequestForm';
import { EmergencyFeed } from './pages/EmergencyFeed';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <div className="min-h-screen flex flex-col bg-white">
            <Navbar />
            
            {/* Main content wrapper with flexing to keep footer at the bottom */}
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<DonorDashboard />} />
                <Route path="/search-donors" element={<SearchDonor />} />
                <Route path="/request-blood" element={<BloodRequestForm />} />
                <Route path="/emergency-feed" element={<EmergencyFeed />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin" element={<AdminDashboard />} />
                
                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}
