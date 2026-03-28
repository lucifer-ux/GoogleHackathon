import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AnalyticsChatbot } from '../components/agent/AnalyticsChatbot';
import * as bqService from '../services/bigQueryService';
import * as authContext from '../context/AuthContext';

// Mock all external API services immediately
vi.mock('../services/bigQueryService', () => ({
  runBigQuerySQL: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@google/generative-ai', () => {
  const mockGenerateContent = vi.fn();
  class GoogleGenerativeAI {
    getGenerativeModel() {
      return { generateContent: mockGenerateContent };
    }
  }
  return {
    GoogleGenerativeAI,
    __mockGenerateContent: mockGenerateContent, // Expose for tests
  };
});

describe('Agent Analytics Chatbot Widget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (authContext.useAuth as any).mockReturnValue({ user: { accessToken: 'mock-token' } });
  });

  it('1. Initializes with a friendly greeting and suggested prompt chips', () => {
    render(<AnalyticsChatbot />);
    
    // Greeting
    expect(screen.getByText(/Hi! I'm your Analytics Assistant/i)).toBeInTheDocument();
    
    // Chips
    expect(screen.getByText(/How many loans were disbursed by region/i)).toBeInTheDocument();
    expect(screen.getByText(/What is the loan type breakdown/i)).toBeInTheDocument();
  });

  it('2. Full Gemini Text-to-SQL + BigQuery Mock Execution Pipeline works end-to-end', async () => {
    // 1. Mock Gemini Phase 1: Text to SQL
    const { __mockGenerateContent } = await import('@google/generative-ai') as any;
    __mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => 'SELECT region, count(*) as count FROM loan_events GROUP BY region' }
    });

    // 2. Mock BigQuery execution rows
    (bqService.runBigQuerySQL as any).mockResolvedValueOnce([
      { region: 'Mumbai', count: '10' },
      { region: 'Delhi', count: '5' }
    ]);

    // 3. Mock Gemini Phase 2: SQL rows to Plain English Answer
    __mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => 'The data shows 10 loans in Mumbai, and 5 in Delhi.' }
    });

    render(<AnalyticsChatbot />);

    // Agent hits a suggestion chip
    fireEvent.click(screen.getByText(/How many loans were disbursed by region/i));

    // Verify thinking state renders
    expect(screen.getByText(/Querying BigQuery/i)).toBeInTheDocument();

    // Await conclusion
    await waitFor(() => {
      expect(screen.getByText(/The data shows 10 loans in Mumbai/i)).toBeInTheDocument();
    });
    
    // Verify specific query reached BQ Mock wrapper
    expect(bqService.runBigQuerySQL).toHaveBeenCalledWith(
      'SELECT region, count(*) as count FROM loan_events GROUP BY region', 
      'mock-token'
    );

    // Verify Data Table successfully mounted based on raw BQ rows
    expect(screen.getByText('Mumbai')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('3. Renders graceful fallback UI message when BigQuery throws 403 / unauthenticated exception', async () => {
    const { __mockGenerateContent } = await import('@google/generative-ai') as any;
    __mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => 'SELECT * FROM loan_events' }
    });

    // Simulate complete API collapse or missing GCP IAM scopes
    (bqService.runBigQuerySQL as any).mockRejectedValue(new Error('BigQuery Backend 500'));

    render(<AnalyticsChatbot />);

    const input = screen.getByPlaceholderText(/Ask about loans/i);
    fireEvent.change(input, { target: { value: 'Show me data' } });
    fireEvent.click(screen.getByRole('button', { name: '' })); // Target send button by icon wrapping

    await waitFor(() => {
      // The application should NEVER crash. Instead, our resilient message shows:
      expect(screen.getByText(/BigQuery data is currently being processed/i)).toBeInTheDocument();
    });
  });
});
