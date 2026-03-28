import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApplicantsFromSheet } from '../services/sheetsService';
import type { LoanApplicant } from '../services/sheetsService';
import { RefreshCcw, Search, PhoneCall, Mail, ExternalLink, Activity } from 'lucide-react';

export const AgentDashboard = () => {
  const { user } = useAuth();
  const [applicants, setApplicants] = useState<LoanApplicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      // Pass the agent's OAuth credential if needed for private sheet
      const data = await fetchApplicantsFromSheet(user?.accessToken);
      setApplicants(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load application data from Google Sheets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredApplicants = applicants.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    app.maskedId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="agent-dashboard animate-fade-in">
      <header className="dashboard-header">
        <div className="header-greeting">
          <h2>Agent Action Center</h2>
          <p>Welcome back, {user?.name}. Manage pending loans and view active synced Google Sheet data.</p>
        </div>
        
        <div className="header-actions">
           <button className="btn-secondary" onClick={loadData} disabled={loading}>
              <RefreshCcw size={18} className={loading ? "spinner" : ""} /> Sync Sheets
           </button>
        </div>
      </header>
      
      <div className="stats-grid">
        <div className="card glass-panel flex-row">
          <div className="stat-icon-wrapper">
            <Activity size={24} className="text-accent" />
          </div>
          <div className="stat-content">
            <h3>Pending Apps</h3>
            <p className="stat-value">{applicants.length}</p>
          </div>
        </div>
        
        <div className="card glass-panel search-card">
           <Search size={20} className="text-muted" />
           <input 
             type="text" 
             placeholder="Search by Name or Masked ID..." 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="search-input"
           />
        </div>
      </div>

      <div className="data-table-container card">
         {error ? (
            <div className="error-text">{error}</div>
         ) : loading ? (
            <div className="loader-container">
               <span className="spinner"><RefreshCcw size={32} /></span>
               <p>Fetching directly from Workspace...</p>
            </div>
         ) : applicants.length === 0 ? (
            <div className="loader-container">
               <p>No applicants found in the associated Google Sheet.</p>
            </div>
         ) : (
            <table className="data-table">
               <thead>
                 <tr>
                   <th>Date</th>
                   <th>Applicant Name</th>
                   <th>Verified Document</th>
                   <th>Masked ID</th>
                   <th>Status</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                  {filteredApplicants.map((app) => (
                    <tr key={app.id}>
                      <td>{new Date(app.submittedAt).toLocaleDateString()}</td>
                      <td className="font-bold">{app.name}</td>
                      <td>
                        <span className="badge-doc">{app.documentType}</span>
                      </td>
                      <td className="font-mono">{app.maskedId}</td>
                      <td>
                        <span className={`badge-status ${app.loanStatus.includes('MEETING') ? 'scheduled' : 'pending'}`}>
                           {app.loanStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="actions-cell">
                         <button className="btn-icon" title="Call User" onClick={() => alert('Starting call flow...')}>
                            <PhoneCall size={18} />
                         </button>
                         <button className="btn-icon" title="Email User" onClick={() => window.open(`mailto:${app.email}`)}>
                            <Mail size={18} />
                         </button>
                         <button className="btn-icon" title="View Full Profile" onClick={() => alert('Opening details view...')}>
                            <ExternalLink size={18} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         )}
      </div>

      <style>{`
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .dashboard-header h2 {
          font-size: 2rem;
          color: var(--text-primary);
        }

        .dashboard-header p {
          color: var(--text-secondary);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .flex-row {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .stat-icon-wrapper {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: rgba(16, 185, 129, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .text-accent { color: var(--accent-primary); }

        .stat-content h3 {
          font-size: 1rem;
          color: var(--text-secondary);
          margin: 0;
          font-weight: 500;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .search-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0 1.5rem;
        }

        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          box-shadow: none;
          font-size: 1rem;
          color: var(--text-primary);
        }
        
        .search-input:focus {
          box-shadow: none;
        }

        .text-muted { color: var(--text-muted); }

        .data-table-container {
          overflow-x: auto;
          padding: 0;
        }

        .loader-container {
          padding: 4rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: var(--text-secondary);
        }

        .error-text {
          padding: 2rem;
          color: var(--accent-danger);
          text-align: center;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .data-table th {
          padding: 1rem 1.5rem;
          border-bottom: 2px solid var(--border-color);
          color: var(--text-secondary);
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.8rem;
          letter-spacing: 0.05em;
        }

        .data-table td {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
          color: var(--text-primary);
        }

        .data-table tbody tr:hover {
          background-color: var(--bg-tertiary);
        }

        .font-bold { font-weight: 600; }
        .font-mono { font-family: monospace; letter-spacing: 0.05rem; }

        .badge-doc {
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          padding: 0.25rem 0.5rem;
          border-radius: var(--border-radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
        }

        .badge-status {
          padding: 0.4rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .badge-status.scheduled {
          background: rgba(16, 185, 129, 0.1);
          color: var(--accent-success);
        }

        .badge-status.pending {
          background: rgba(245, 158, 11, 0.1);
          color: var(--accent-warning);
        }

        .actions-cell {
          display: flex;
          gap: 0.75rem;
        }

        .btn-icon {
          color: var(--text-secondary);
          background: var(--bg-tertiary);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }

        .btn-icon:hover {
          background: var(--accent-primary);
          color: white;
          transform: translateY(-2px);
        }

        .btn-secondary {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
          padding: 0.5rem 1rem;
          border-radius: var(--border-radius-sm);
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          border: 1px solid var(--border-color);
          transition: all var(--transition-normal);
        }

        .btn-secondary:hover {
          border-color: var(--accent-primary);
          color: var(--accent-primary);
        }

        .spinner {
          animation: spin 1s linear infinite;
        }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};
