import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Background from './components/Background';
import SplineBackground from './components/SplineBackground';
import Dashboard from './pages/Dashboard';
import Villages from './pages/Villages';
import Workers from './pages/Workers';
import Alerts from './pages/Alerts';
// Removed Status page per requirements
import Duties from './pages/Duties';
import Predictions from './pages/Predictions';
import Problems from './pages/Problems';
import PatientProblems from './pages/PatientProblems';
import WaterProblems from './pages/WaterProblems';
import AllocatedZones from './pages/AllocatedZones';
import Login from './pages/Login';
import './App.css';

const RequireAuth = ({ children }) => {
  const isAuthed = typeof window !== 'undefined' && localStorage.getItem('auth') === '1';
  const location = useLocation();
  if (!isAuthed) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
};

const AppContent = () => {
  const location = useLocation();
  return (
      <div className={`min-h-screen ${location.pathname === '/login' ? 'bg-transparent' : 'bg-gray-50'}`}>
        {location.pathname === '/login' && <Background />}
        {location.pathname !== '/login' && <SplineBackground />}
        {location.pathname !== '/login' && <Sidebar />}
        {location.pathname !== '/login' && <Navbar />}
        
        <main className={location.pathname !== '/login' ? 'pt-24 lg:pl-64 relative z-10' : ''}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<RequireAuth><Villages /></RequireAuth>} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/villages" element={<RequireAuth><Villages /></RequireAuth>} />
            <Route path="/workers" element={<RequireAuth><Workers /></RequireAuth>} />
            <Route path="/duties" element={<RequireAuth><Duties /></RequireAuth>} />
            <Route path="/zones" element={<RequireAuth><AllocatedZones /></RequireAuth>} />
            <Route path="/predictions" element={<RequireAuth><Predictions /></RequireAuth>} />
            <Route path="/problems" element={<RequireAuth><Problems /></RequireAuth>} />
            <Route path="/patient-problems" element={<RequireAuth><PatientProblems /></RequireAuth>} />
            <Route path="/water-problems" element={<RequireAuth><WaterProblems /></RequireAuth>} />
            <Route path="/alerts" element={<RequireAuth><Alerts /></RequireAuth>} />
          </Routes>
        </main>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'white',
              color: '#333',
            },
          }}
        />
      </div>
  );
};

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;
