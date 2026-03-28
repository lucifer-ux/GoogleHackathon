import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApplicantsFromSheet } from '../services/sheetsService';
import type { LoanApplicant } from '../services/sheetsService';
import { AnalyticsDashboard } from '../components/agent/AnalyticsDashboard';
import { AnalyticsChatbot } from '../components/agent/AnalyticsChatbot';
import { env } from '../config/env';
import {
  RefreshCcw, Search, Mail, ExternalLink,
  Activity, FileSpreadsheet, Calendar, BarChart2, MessageSquare, Users
} from 'lucide-react';

type AgentTab = 'APPLICANTS' | 'ANALYTICS' | 'CHATBOT';

const tabs: { id: AgentTab; label: string; icon: React.ReactNode }[] = [
  { id: 'APPLICANTS', label: 'Applications', icon: <Users size={16} /> },
  { id: 'ANALYTICS', label: 'Analytics', icon: <BarChart2 size={16} /> },
  { id: 'CHATBOT', label: 'AI Assistant', icon: <MessageSquare size={16} /> },
];

export const AgentDashboard = () => {
  const { user } = useAuth();
  const [applicants, setApplicants] = useState<LoanApplicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<AgentTab>('APPLICANTS');

  // Debounced search state
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search input (300ms delay)
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(value);
    }, 300);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApplicantsFromSheet(user?.accessToken);
      setApplicants(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load application data from Google Sheets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // Memoize filtered applicants using debounced search term
  const filteredApplicants = useMemo(() =>
    applicants.filter(app =>
      app.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      app.maskedId.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    ),
    [applicants, debouncedSearchTerm]
  );

  // Memoize stats calculations
  const stats = useMemo(() => ({
    total: applicants.length,
    meetingScheduled: applicants.filter(a => a.loanStatus.includes('MEETING')).length,
    processing: applicants.filter(a => a.loanStatus === 'PROCESSING').length,
  }), [applicants]);

  return (
    <div className="agent-dashboard animate-fade-in">
      <header className="dashboard-header">
        <div className="header-greeting">
          <h2>Agent Action Center</h2>
          <p>Welcome back, {user?.name}. Manage your pipeline and query analytics with AI.</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={() => window.open(`https://docs.google.com/spreadsheets/d/${env.GOOGLE_SHEET_ID}/edit`, '_blank')}>
            <FileSpreadsheet size={16} /> Open Sheet
          </button>
          <button className="btn-secondary" onClick={loadData} disabled={loading}>
            <RefreshCcw size={16} className={loading ? 'spinner' : ''} /> Sync Data
          </button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-chip glass-panel">
          <Activity size={16} className="text-accent" />
          <div>
            <p className="stat-label">Total Applications</p>
            <p className="stat-num">{stats.total}</p>
          </div>
        </div>
        <div className="stat-chip glass-panel">
          <div className="status-dot scheduled" />
          <div>
            <p className="stat-label">Meeting Scheduled</p>
            <p className="stat-num">{stats.meetingScheduled}</p>
          </div>
        </div>
        <div className="stat-chip glass-panel">
          <div className="status-dot pending" />
          <div>
            <p className="stat-label">Processing</p>
            <p className="stat-num">{stats.processing}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-row">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'APPLICANTS' && (
        <>
          <div className="search-bar glass-panel">
            <Search size={18} className="text-muted" />
            <input
              type="text"
              placeholder="Search by name or masked document ID..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="data-table-container card">
            {error ? (
              <div className="empty-state">{error}</div>
            ) : loading ? (
              <div className="empty-state">
                <RefreshCcw size={32} className="spinner text-muted" />
                <p>Fetching from Google Workspace...</p>
              </div>
            ) : filteredApplicants.length === 0 ? (
              <div className="empty-state">
                <p>No applicants found in the connected Google Sheet.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Submitted</th>
                    <th>Applicant</th>
                    <th>Document</th>
                    <th>Masked ID</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplicants.map((app) => (
                    <tr key={app.id}>
                      <td className="date-cell">{new Date(app.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td>
                        <div className="applicant-cell">
                          <span className="applicant-name">{app.name}</span>
                          <span className="applicant-email">{app.email}</span>
                        </div>
                      </td>
                      <td><span className="badge-doc">{app.documentType}</span></td>
                      <td className="font-mono">{app.maskedId}</td>
                      <td>
                        <span className={`badge-status ${app.loanStatus.includes('MEETING') ? 'scheduled' : app.loanStatus === 'PROCESSING' ? 'pending' : 'default'}`}>
                          {app.loanStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button className="btn-icon" title="Email Applicant" onClick={() => window.open(`mailto:${app.email}`)}>
                            <Mail size={15} />
                          </button>
                          <button className="btn-icon" title="View Calendar" onClick={() => window.open('https://calendar.google.com/calendar/r')}>
                            <Calendar size={15} />
                          </button>
                          <button className="btn-icon" title="View in Sheet" onClick={() => window.open(`https://docs.google.com/spreadsheets/d/${env.GOOGLE_SHEET_ID}/edit`, '_blank')}>
                            <ExternalLink size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {activeTab === 'ANALYTICS' && <AnalyticsDashboard />}

      {activeTab === 'CHATBOT' && (
        <div className="chatbot-section">
          <div className="chatbot-intro">
            <MessageSquare size={20} className="text-accent" />
            <div>
              <h4>AI Analytics Assistant</h4>
              <p>Ask anything about your loan portfolio in plain English. Gemini will generate BigQuery SQL and return insights instantly.</p>
            </div>
          </div>
          <AnalyticsChatbot />
        </div>
      )}

      <style>{`
        .agent-dashboard { display: flex; flex-direction: column; gap: 1.5rem; }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .dashboard-header h2 { font-size: 2rem; color: var(--text-primary); }
        .dashboard-header p { color: var(--text-secondary); }
        .header-actions { display: flex; gap: 0.75rem; }

        .stats-bar {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .stat-chip {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.85rem 1.25rem;
          flex: 1;
          min-width: 160px;
        }

        .stat-label { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
        .stat-num { font-size: 1.4rem; font-weight: 700; color: var(--text-primary); }
        .text-accent { color: var(--accent-primary); }
        .text-muted { color: var(--text-muted); }

        .status-dot {
          width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
        }
        .status-dot.scheduled { background: var(--accent-success); }
        .status-dot.pending { background: var(--accent-warning); }

        .tabs-row {
          display: flex;
          gap: 0.25rem;
          border-bottom: 2px solid var(--border-color);
          padding-bottom: 0;
        }

        .tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-muted);
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          margin-bottom: -2px;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .tab-btn:hover { color: var(--text-primary); }
        .tab-btn.active { color: var(--accent-primary); border-bottom-color: var(--accent-primary); }

        .search-bar {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1.25rem;
        }
        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          box-shadow: none;
          font-size: 0.95rem;
          color: var(--text-primary);
        }
        .search-input:focus { box-shadow: none; outline: none; }

        .data-table-container { overflow-x: auto; padding: 0; }

        .empty-state {
          padding: 4rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: var(--text-secondary);
        }

        .data-table { width: 100%; border-collapse: collapse; text-align: left; }
        .data-table th {
          padding: 0.85rem 1.25rem;
          border-bottom: 2px solid var(--border-color);
          color: var(--text-secondary);
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.06em;
          white-space: nowrap;
        }
        .data-table td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
          color: var(--text-primary);
          vertical-align: middle;
        }
        .data-table tbody tr:hover { background: var(--bg-tertiary); }

        .date-cell { color: var(--text-muted); font-size: 0.85rem; white-space: nowrap; }
        .font-mono { font-family: monospace; letter-spacing: 0.05em; }

        .applicant-cell { display: flex; flex-direction: column; gap: 0.2rem; }
        .applicant-name { font-weight: 600; }
        .applicant-email { font-size: 0.8rem; color: var(--text-muted); }

        .badge-doc {
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        .badge-status {
          padding: 0.3rem 0.7rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .badge-status.scheduled { background: rgba(16,185,129,0.12); color: var(--accent-success); }
        .badge-status.pending { background: rgba(245,158,11,0.12); color: var(--accent-warning); }
        .badge-status.default { background: var(--bg-tertiary); color: var(--text-secondary); }

        .actions-cell { display: flex; gap: 0.5rem; }

        .btn-icon {
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          display: flex; align-items: center; justify-content: center;
          transition: all var(--transition-fast);
          border: 1px solid var(--border-color);
          cursor: pointer;
        }
        .btn-icon:hover { background: var(--accent-primary); color: white; border-color: var(--accent-primary); transform: translateY(-1px); }

        .btn-secondary {
          display: inline-flex; align-items: center; gap: 0.5rem;
          background: var(--bg-tertiary); color: var(--text-primary);
          padding: 0.5rem 1rem; border-radius: var(--border-radius-sm);
          border: 1px solid var(--border-color);
          font-size: 0.9rem; font-weight: 500;
          transition: all var(--transition-fast); cursor: pointer;
        }
        .btn-secondary:hover { border-color: var(--accent-primary); color: var(--accent-primary); }
        .btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }

        .chatbot-section { display: flex; flex-direction: column; gap: 1rem; }
        .chatbot-intro {
          display: flex; align-items: flex-start; gap: 1rem;
          padding: 1rem 1.25rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
        }
        .chatbot-intro h4 { font-size: 1rem; margin-bottom: 0.25rem; }
        .chatbot-intro p { font-size: 0.85rem; color: var(--text-secondary); }

        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};
