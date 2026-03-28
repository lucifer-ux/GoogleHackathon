import { describe, it, expect, vi, beforeEach } from 'vitest';
import { insertLoanEvent, runBigQuerySQL, type LoanEvent } from '../services/bigQueryService';

// Mock system environment variables since Vite `import.meta.env` behaves differently in test node context
vi.mock('vite', () => ({}));
vi.stubEnv('VITE_GCP_PROJECT_ID', 'test-project-123');

const mockEvent: LoanEvent = {
  eventId: 'evt-test-999',
  userId: 'user@test.com',
  loanType: 'Personal',
  loanAmount: 50000,
  loanStatus: 'PROCESSING',
  region: 'Mumbai',
  state: 'Maharashtra',
  panMasked: 'ABCDE****F',
  documentType: 'PAN',
  offerSelected: 'Personal Loan Focus',
  requiresAgentHelp: false,
  submittedAt: new Date().toISOString()
};

describe('BigQuery Data Warehouse Service', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('1. Streaming Insert gracefully short-circuits to Mock Success (True) if no live GCP token exists', async () => {
    // Calling it entirely unauthenticated triggers the simulated resilience wrapper
    const result = await insertLoanEvent(mockEvent);
    expect(result).toBe(true);
  });

  it('2. runBigQuerySQL parses jobs.query rows output dynamically into stable JSON arrays', async () => {
    // Setup fetch mock globally to simulate Google API returning complex legacy json payload
    const rawBQResponse = {
      schema: { fields: [{ name: 'region' }, { name: 'count' }] },
      rows: [
        { f: [{ v: 'Delhi' }, { v: '90' }] },
        { f: [{ v: 'Mumbai' }, { v: '14' }] }
      ]
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(rawBQResponse)
    });

    const rows = await runBigQuerySQL('SELECT everything', 'mock_token');
    
    // Validate we map proprietary GCP row cell architecture => generic object hashes
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ region: 'Delhi', count: '90' });
    expect(rows[1]).toEqual({ region: 'Mumbai', count: '14' });
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('3. Automatically delegates queries to rich mock datasets when queries contain known schema keywords but fetch fails', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));
    
    const rows = await runBigQuerySQL('select count(*) where loan_type is not null', 'mock_token');
    
    // The query includes 'loan_type', verify it kicks down to the mock datasets
    expect(rows[0]).toHaveProperty('loanType');
    expect(rows.length).toBeGreaterThan(1);
  });
});
