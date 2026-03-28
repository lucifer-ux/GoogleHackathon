import { TrendingUp, MapPin, Users, DollarSign, PieChart, BarChart2 } from 'lucide-react';

// Mocked analytics data — will be replaced with live BigQuery queries
const MOCK_STATS = {
  totalDisbursed: '₹32.4 Cr',
  totalLoans: 544,
  conversionRate: '67%',
  avgLoanAmount: '₹5.96 L',
};

const REGION_DATA = [
  { region: 'Mumbai', loans: 142, amount: '₹9.8 Cr', pct: 26 },
  { region: 'Bengaluru', loans: 118, amount: '₹7.2 Cr', pct: 22 },
  { region: 'Delhi', loans: 97, amount: '₹6.1 Cr', pct: 18 },
  { region: 'Hyderabad', loans: 76, amount: '₹4.9 Cr', pct: 14 },
  { region: 'Pune', loans: 61, amount: '₹3.8 Cr', pct: 11 },
  { region: 'Others', loans: 50, amount: '₹0.6 Cr', pct: 9 },
];

const LOAN_TYPE_DATA = [
  { type: 'Personal', count: 234, color: 'var(--accent-primary)' },
  { type: 'Home', count: 98, color: 'var(--accent-success)' },
  { type: 'Business', count: 67, color: 'var(--accent-warning)' },
  { type: 'Education', count: 45, color: '#8b5cf6' },
];

const getStatusColor = (pct: number) => {
  if (pct >= 20) return 'var(--accent-primary)';
  if (pct >= 15) return 'var(--accent-success)';
  if (pct >= 10) return 'var(--accent-warning)';
  return 'var(--text-muted)';
};

export const AnalyticsDashboard = () => {
  return (
    <div className="analytics-wrapper animate-fade-in">
      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card glass-panel">
          <div className="kpi-icon" style={{ background: 'rgba(79,70,229,0.12)', color: 'var(--accent-primary)' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <p className="kpi-label">Total Disbursed</p>
            <p className="kpi-value">{MOCK_STATS.totalDisbursed}</p>
          </div>
        </div>
        <div className="kpi-card glass-panel">
          <div className="kpi-icon" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--accent-success)' }}>
            <Users size={22} />
          </div>
          <div>
            <p className="kpi-label">Total Loans</p>
            <p className="kpi-value">{MOCK_STATS.totalLoans}</p>
          </div>
        </div>
        <div className="kpi-card glass-panel">
          <div className="kpi-icon" style={{ background: 'rgba(245,158,11,0.12)', color: 'var(--accent-warning)' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="kpi-label">Conversion Rate</p>
            <p className="kpi-value">{MOCK_STATS.conversionRate}</p>
          </div>
        </div>
        <div className="kpi-card glass-panel">
          <div className="kpi-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}>
            <BarChart2 size={22} />
          </div>
          <div>
            <p className="kpi-label">Avg Loan Size</p>
            <p className="kpi-value">{MOCK_STATS.avgLoanAmount}</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Regional Distribution */}
        <div className="chart-card glass-panel">
          <div className="chart-header">
            <MapPin size={18} />
            <h4>Region-wise Disbursement</h4>
          </div>
          <div className="region-list">
            {REGION_DATA.map((r) => (
              <div key={r.region} className="region-row">
                <div className="region-meta">
                  <span className="region-name">{r.region}</span>
                  <span className="region-stat">{r.loans} loans · {r.amount}</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${r.pct}%`,
                      background: getStatusColor(r.pct),
                    }}
                  />
                </div>
                <span className="region-pct">{r.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Loan Type Breakdown */}
        <div className="chart-card glass-panel">
          <div className="chart-header">
            <PieChart size={18} />
            <h4>Loan Type Breakdown</h4>
          </div>
          <div className="loan-type-list">
            {LOAN_TYPE_DATA.map((l) => {
              const total = LOAN_TYPE_DATA.reduce((a, b) => a + b.count, 0);
              const pct = Math.round((l.count / total) * 100);
              return (
                <div key={l.type} className="loan-type-row">
                  <div className="type-dot" style={{ background: l.color }} />
                  <span className="type-name">{l.type}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%`, background: l.color }} />
                  </div>
                  <span className="type-stat">{l.count} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .analytics-wrapper {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .kpi-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem 1.5rem;
        }

        .kpi-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .kpi-label {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 0.25rem;
          font-weight: 500;
        }

        .kpi-value {
          font-size: 1.6rem;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        @media (max-width: 900px) {
          .charts-grid { grid-template-columns: 1fr; }
        }

        .chart-card {
          padding: 1.5rem;
        }

        .chart-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
          color: var(--accent-primary);
        }

        .chart-header h4 {
          font-size: 1rem;
          color: var(--text-primary);
          margin: 0;
        }

        .region-list, .loan-type-list {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .region-row, .loan-type-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .region-meta {
          width: 150px;
          flex-shrink: 0;
        }

        .region-name, .type-name {
          font-weight: 600;
          font-size: 0.85rem;
          color: var(--text-primary);
        }

        .region-stat {
          display: block;
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .bar-track {
          flex: 1;
          height: 6px;
          background: var(--bg-tertiary);
          border-radius: 99px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .region-pct, .type-stat {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 600;
          width: 70px;
          text-align: right;
          flex-shrink: 0;
        }

        .type-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
};
