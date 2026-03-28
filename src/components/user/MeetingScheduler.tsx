import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createCalendarMeeting } from '../../services/calendarService';
import { submitApplicantToSheet } from '../../services/sheetsService';
import { Calendar, Clock, CheckCircle, Loader2 } from 'lucide-react';

interface Props {
  extractedData: any;
  offerSelected: string;
  onComplete: () => void;
}

export const MeetingScheduler = ({ extractedData, offerSelected, onComplete }: Props) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (!date || !time) {
      setError('Please select a date and time.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Create Event (Mocked if no token)
      const startDateTime = new Date(`${date}T${time}`).toISOString();
      const endDateTime = new Date(new Date(startDateTime).getTime() + 30 * 60000).toISOString(); // +30 mins

      const calendarRes = await createCalendarMeeting(
        {
          summary: `Loan Discussion: ${user?.name || 'Applicant'}`,
          description: `Discussing ${offerSelected} loan details. Verified ID: ${extractedData.maskedId}`,
          startDateTime,
          endDateTime,
          attendees: [{ email: user?.email || 'test@example.com' }]
        },
        user?.accessToken 
      );

      if (!calendarRes.success) {
         setError('Failed to schedule calendar meeting.');
         setLoading(false);
         return;
      }

      // 2. Push to Google Sheets API
      await submitApplicantToSheet(
        {
          id: `app-${Date.now()}`,
          name: user?.name || extractedData.name,
          email: user?.email || 'N/A',
          documentType: extractedData.documentType,
          maskedId: extractedData.maskedId,
          loanStatus: 'MEETING_SCHEDULED',
          submittedAt: new Date().toISOString()
        },
        user?.accessToken
      );

      setSuccess(true);
      setTimeout(() => onComplete(), 3000);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="success-wrapper animate-fade-in">
        <CheckCircle size={64} className="text-success" />
        <h2>Application Submitted!</h2>
        <p>Your calendar event has been created and the Loan Agent has been notified.</p>
        <p className="redirect-text">Redirecting you to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="scheduler-wrapper animate-fade-in">
      <div className="step-header">
         <h3>Schedule Agent Call</h3>
         <p>Pick a time to finalize your {offerSelected} loan. We'll automatically invite you via Google Calendar.</p>
      </div>

      <div className="form-grid glass-panel">
        <div className="input-group">
           <label>
             <Calendar size={18} /> Date
           </label>
           <input 
             type="date" 
             value={date} 
             onChange={(e) => setDate(e.target.value)} 
             min={new Date().toISOString().split('T')[0]}
           />
        </div>

        <div className="input-group">
           <label>
             <Clock size={18} /> Time
           </label>
           <input 
             type="time" 
             value={time} 
             onChange={(e) => setTime(e.target.value)} 
           />
        </div>
      </div>

      {error && <div className="error-text">{error}</div>}

      <div className="action-row">
        <button className="btn-primary" onClick={handleSubmit} disabled={loading || !date || !time}>
          {loading ? <Loader2 className="spinner" size={20} /> : 'Confirm & Submit Application'}
        </button>
      </div>

      <style>{`
        .scheduler-wrapper {
          width: 100%;
          max-width: 500px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .step-header {
          text-align: center;
        }

        .step-header h3 {
          font-size: 1.5rem;
          color: var(--text-primary);
        }

        .form-grid {
          display: grid;
          gap: 1.5rem;
          padding: 2rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .input-group label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .error-text {
          color: var(--accent-danger);
          text-align: center;
          font-size: 0.9rem;
        }

        .action-row {
          display: flex;
          justify-content: center;
        }

        .success-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 1rem;
          min-height: 400px;
        }

        .text-success { color: var(--accent-success); }
        .success-wrapper h2 { font-size: 2rem; color: var(--text-primary); }
        .redirect-text { color: var(--text-muted); font-size: 0.9rem; margin-top: 1rem; }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
