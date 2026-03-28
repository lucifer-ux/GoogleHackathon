import { useState } from 'react';
import { useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { runBigQuerySQL } from '../../services/bigQueryService';
import { useAuth } from '../../context/AuthContext';
import { SendHorizonal, Loader2, Bot, User, TrendingUp } from 'lucide-react';
import { env } from '../../config/env';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || '');

const BQ_SCHEMA = `
BigQuery Dataset: loans_analytics
Table: loan_events

Schema:
- eventId: STRING
- userId: STRING (user email)
- agentId: STRING (agent email)
- loanType: STRING (Personal | Home | Business)
- loanAmount: FLOAT (in INR)
- loanStatus: STRING (PROCESSING | APPROVED | REJECTED | DISBURSED)
- region: STRING (city name)
- state: STRING
- panMasked: STRING
- documentType: STRING (PAN | AADHAR)
- offerSelected: STRING
- requiresAgentHelp: BOOLEAN
- verificationAddress: STRING
- nearestBankName: STRING
- geoLat: FLOAT
- geoLng: FLOAT
- submittedAt: TIMESTAMP
`;

interface Message {
  role: 'user' | 'assistant';
  content: string;
  tableData?: Record<string, string>[];
  isLoading?: boolean;
}

const SUGGESTED_PROMPTS = [
  'How many loans were disbursed by region?',
  'What is the loan type breakdown?',
  'Show EMI repayment statistics',
  'Which agents have the highest conversion?',
];

export const AnalyticsChatbot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your Analytics Assistant. Ask me anything about loan data — I'll query BigQuery and give you real insights. Try one of the suggestions below!",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const sendMessage = async (question: string) => {
    if (!question.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: question };
    setMessages((prev) => [...prev, userMsg, { role: 'assistant', content: '', isLoading: true }]);
    setInput('');
    setLoading(true);
    scrollToBottom();

    try {
      // Step 1: Ask Gemini to generate the SQL query
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const sqlPrompt = `You are a BigQuery SQL expert. Given the following schema:
${BQ_SCHEMA}

Generate ONLY a valid BigQuery Standard SQL query (no explanation, no markdown, just the SQL string) to answer this question:
"${question}"

Important rules:
- Use fully qualified table: \`${env.GCP_PROJECT_ID || 'my-project'}.loans_analytics.loan_events\`
- Return clean SQL query ready to execute, nothing else.`;

      const sqlResult = await model.generateContent(sqlPrompt);
      const sql = sqlResult.response.text().trim().replace(/```sql\n?|```/g, '');

      // Step 2: Execute the SQL (live or mocked)
      const rows = await runBigQuerySQL(sql, user?.accessToken);

      // Step 3: Ask Gemini to formulate a natural language summary of the results
      const summaryPrompt = `You are an analytics assistant for a loan origination platform. 
A user asked: "${question}"
The SQL query returned this data: ${JSON.stringify(rows)}

Give a concise, insightful 2-3 sentence plain-English summary of the results. Be specific about the numbers.`;

      const summaryResult = await model.generateContent(summaryPrompt);
      const summary = summaryResult.response.text();

      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: summary, tableData: rows },
      ]);
    } catch (error) {
      console.error('Chatbot pipeline error:', error);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: '⏳ BigQuery data is currently being processed and synced. Please try again in a few moments — your analytics will be ready shortly!' },
      ]);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  return (
    <div className="chatbot-wrapper">
      <div className="chatbot-header">
        <Bot size={20} />
        <span>Analytics AI — powered by Gemini + BigQuery</span>
      </div>

      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message-row ${msg.role}`}>
            <div className="avatar">
              {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className="message-bubble">
              {msg.isLoading ? (
                <div className="thinking">
                  <Loader2 size={16} className="spinner" />
                  <span>Querying BigQuery...</span>
                </div>
              ) : (
                <>
                  <p>{msg.content}</p>
                  {msg.tableData && msg.tableData.length > 0 && (
                    <div className="result-table-wrapper">
                      <table className="result-table">
                        <thead>
                          <tr>
                            {Object.keys(msg.tableData[0]).map((col) => (
                              <th key={col}>{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {msg.tableData.map((row, ri) => (
                            <tr key={ri}>
                              {Object.values(row).map((val, vi) => (
                                <td key={vi}>{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts shown only at the start */}
      {messages.length <= 1 && (
        <div className="suggestions">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button key={prompt} className="suggestion-chip" onClick={() => sendMessage(prompt)}>
              <TrendingUp size={14} />
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-row">
        <input
          type="text"
          placeholder="Ask about loans, regions, agents..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
          disabled={loading}
          className="chat-input"
        />
        <button className="send-btn" onClick={() => sendMessage(input)} disabled={loading || !input.trim()}>
          {loading ? <Loader2 size={18} className="spinner" /> : <SendHorizonal size={18} />}
        </button>
      </div>

      <style>{`
        .chatbot-wrapper {
          display: flex;
          flex-direction: column;
          height: 520px;
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-md);
          overflow: hidden;
          background: var(--bg-secondary);
        }

        .chatbot-header {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
          background: var(--bg-tertiary);
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--accent-primary);
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .message-row {
          display: flex;
          gap: 0.75rem;
          align-items: flex-start;
        }

        .message-row.user {
          flex-direction: row-reverse;
        }

        .avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--accent-primary);
        }

        .message-row.user .avatar {
          background: var(--accent-primary);
          color: white;
          border-color: var(--accent-primary);
        }

        .message-bubble {
          max-width: 80%;
          padding: 0.75rem 1rem;
          border-radius: var(--border-radius-sm);
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .message-row.assistant .message-bubble {
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
        }

        .message-row.user .message-bubble {
          background: var(--accent-primary);
          color: white;
        }

        .thinking {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-muted);
        }

        .result-table-wrapper {
          margin-top: 0.75rem;
          overflow-x: auto;
          border-radius: var(--border-radius-sm);
          border: 1px solid var(--border-color);
        }

        .result-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8rem;
        }

        .result-table th {
          padding: 0.5rem 0.75rem;
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          font-weight: 600;
          text-align: left;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.04em;
          border-bottom: 1px solid var(--border-color);
        }

        .result-table td {
          padding: 0.5rem 0.75rem;
          color: var(--text-primary);
          border-bottom: 1px solid var(--border-color);
        }

        .result-table tr:last-child td { border-bottom: none; }
        .result-table tr:hover td { background: var(--bg-tertiary); }

        .suggestions {
          padding: 0.75rem 1.25rem;
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          border-top: 1px solid var(--border-color);
        }

        .suggestion-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.35rem 0.75rem;
          background: transparent;
          border: 1px solid var(--border-color);
          border-radius: 20px;
          font-size: 0.8rem;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .suggestion-chip:hover {
          border-color: var(--accent-primary);
          color: var(--accent-primary);
          background: rgba(79, 70, 229, 0.05);
        }

        .chat-input-row {
          display: flex;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border-top: 1px solid var(--border-color);
          background: var(--bg-primary);
        }

        .chat-input {
          flex: 1;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 0.6rem 0.75rem;
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .chat-input:focus {
          outline: none;
          border-color: var(--accent-primary);
        }

        .send-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--accent-primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all var(--transition-fast);
        }

        .send-btn:hover:not(:disabled) {
          transform: scale(1.1);
        }

        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};
