import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePersona } from '../context/PersonaContext';
import { LogOut, User, Building } from 'lucide-react';

export const Layout = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { persona, togglePersona } = usePersona();
  const navigate = useNavigate();

  // Protect all inner routes
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout-container animate-fade-in">
      <header className="navbar glass-panel">
        <div className="navbar-brand">
          <div className="logo-icon">
            {persona === 'USER' ? <User size={24} /> : <Building size={24} />}
          </div>
          <h1>{persona === 'USER' ? 'Loan Application Portal' : 'Agent Command Center'}</h1>
        </div>
        
        <div className="navbar-controls">
          <button 
            className="btn-toggle-persona"
            onClick={togglePersona}
            aria-label="Switch Persona View"
          >
            Switch to {persona === 'USER' ? 'Agent View' : 'User View'}
          </button>

          <div className="user-profile">
            {user?.picture && <img src={user.picture} alt="Profile" className="profile-pic" />}
            <span className="profile-name">{user?.name}</span>
            <button className="btn-icon" onClick={handleLogout} title="Logout">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* Child routes (UserDashboard or AgentDashboard) render here */}
        <Outlet />
      </main>

      {/* Embedded CSS specific to layout purely for speed and module-like scoping */}
      <style>{`
        .layout-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        
        .navbar {
          height: var(--navbar-height);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          position: sticky;
          top: 0;
          z-index: 50;
          border-radius: 0;
          border-left: none;
          border-right: none;
          border-top: none;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .logo-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: var(--accent-primary);
          color: white;
          border-radius: var(--border-radius-sm);
        }

        .navbar-brand h1 {
          font-size: 1.25rem;
          margin: 0;
        }

        .navbar-controls {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .btn-toggle-persona {
          background: var(--bg-tertiary);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          padding: 0.5rem 1rem;
          border-radius: var(--border-radius-sm);
          font-weight: 600;
          transition: all var(--transition-fast);
        }

        .btn-toggle-persona:hover {
          border-color: var(--accent-primary);
          color: var(--accent-primary);
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding-left: 1.5rem;
          border-left: 1px solid var(--border-color);
        }

        .profile-pic {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
        }

        .profile-name {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .btn-icon {
          color: var(--text-muted);
          padding: 0.25rem;
          transition: color var(--transition-fast);
        }

        .btn-icon:hover {
          color: var(--accent-danger);
        }

        .main-content {
          flex: 1;
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
        }
      `}</style>
    </div>
  );
};
