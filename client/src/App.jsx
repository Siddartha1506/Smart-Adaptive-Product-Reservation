import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Placeholders for Pages (will split into files later)
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import ReservationPage from './pages/ReservationPage';
import DashboardPage from './pages/DashboardPage';
import DealsPage from './pages/DealsPage';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/');
  };

  return (
    <div className="app-container">
      <header className="nav-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Link to="/" className="nav-logo">Smart Adaptive Product <span className="text-gradient">Reservation System</span></Link>
          
          <nav className="nav-links">
            <Link to="/deals" className={`nav-link ${location.pathname === '/deals' ? 'active' : ''}`}>Deals</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link>
                <Link to="/reserve" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>New Reservation</Link>
                <button onClick={handleLogout} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>Logout</button>
              </>
            ) : (
              <Link to="/auth" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>Sign In</Link>
            )}
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/reserve" element={isAuthenticated ? <ReservationPage /> : <AuthPage setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/dashboard" element={isAuthenticated ? <DashboardPage /> : <AuthPage setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/deals" element={<DealsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
