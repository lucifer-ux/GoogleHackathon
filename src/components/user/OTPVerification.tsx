import { useState, useRef } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Props {
  onSuccess: () => void;
}

export const OTPVerification = ({ onSuccess }: Props) => {
  const { user } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  
  const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS'>('IDLE');

  // Auto-focus next input
  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Tab to next input if filled
    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const verifyOTP = async () => {
     const enteredOtp = otp.join('');
     if (enteredOtp.length < 6) {
         setError('Please enter the full 6-digit OTP.');
         return;
     }
     if (enteredOtp !== '123456') {
         setError('Invalid OTP. Please use 123456 for this demo.');
         return;
     }

     setError('');
     setVerifying(true);
     setStatus('PROCESSING');

     // The user requested: "show them a loader for 4 seconds with message lender is accepting your loan application"
     await new Promise(res => setTimeout(res, 4000));
     
     setVerifying(false);
     setStatus('SUCCESS');
     
     // Stay on success screen for 2s before triggering the actual API uploads
     await new Promise(res => setTimeout(res, 2000));
     onSuccess();
  };

  return (
    <div className="otp-wrapper animate-fade-in">
       {status === 'IDLE' && (
          <>
             <div className="step-header">
                <h3>Verify Verification Code</h3>
                <p>We've sent a 6-digit verification code to the phone number associated with <strong>{user?.email}</strong>.</p>
             </div>

             <div className="otp-card glass-panel text-center">
                <div className="otp-inputs">
                   {otp.map((digit, index) => (
                      <input
                         key={index}
                         ref={el => { inputRefs.current[index] = el; }}
                         type="text"
                         maxLength={1}
                         value={digit}
                         onChange={e => handleChange(index, e.target.value)}
                         onKeyDown={e => handleKeyDown(index, e)}
                         className="otp-box focus-ring"
                         disabled={verifying}
                      />
                   ))}
                </div>

                {error && <div className="error-text mt-2"><AlertCircle size={16}/> {error}</div>}

                <div className="action-row mt-6">
                   <button className="btn-primary" onClick={verifyOTP} disabled={verifying}>
                       Verify and Submit Application
                   </button>
                </div>
                
                <p className="hint text-muted mt-4">Hint: Use 123456 for demo purposes.</p>
             </div>
          </>
       )}

       {status === 'PROCESSING' && (
          <div className="status-card glass-panel processing animate-scale-in">
             <Loader2 size={64} className="spinner text-accent mb-4 mx-auto" style={{ color: 'var(--accent-primary)' }} />
             <h3>Please Wait...</h3>
             <p>The lender is accepting and processing your loan application.</p>
          </div>
       )}

       {status === 'SUCCESS' && (
          <div className="status-card glass-panel success animate-scale-in">
             <CheckCircle2 size={64} className="text-success mb-4 mx-auto" />
             <h3 className="success-text">Loan is under process!</h3>
             <p>We will notify you once the loan has been fully processed and funds are disbursed.</p>
          </div>
       )}

       <style>{`
          .otp-wrapper {
             width: 100%;
             max-width: 500px;
             margin: 0 auto;
             display: flex;
             flex-direction: column;
             gap: 2rem;
          }

          .step-header { text-align: center; }
          .step-header h3 { font-size: 1.5rem; }
          .step-header p { color: var(--text-secondary); margin-top: 0.5rem; line-height: 1.5; }

          .otp-card {
             padding: 3rem 2rem;
             display: flex;
             flex-direction: column;
             align-items: center;
          }

          .otp-inputs {
             display: flex;
             gap: 0.75rem;
             justify-content: center;
          }

          .otp-box {
             width: 3.5rem;
             height: 4rem;
             font-size: 1.5rem;
             text-align: center;
             border: 2px solid var(--border-color);
             border-radius: var(--border-radius-sm);
             background: var(--bg-primary);
             color: var(--text-primary);
             transition: border-color var(--transition-fast);
          }
          
          .otp-box:focus {
             border-color: var(--accent-primary);
             outline: none;
          }

          .status-card {
             padding: 4rem 2rem;
             text-align: center;
             display: flex;
             flex-direction: column;
             align-items: center;
             justify-content: center;
             min-height: 350px;
          }

          .status-card h3 {
             font-size: 1.5rem;
             margin-bottom: 0.5rem;
             color: var(--text-primary);
          }

          .status-card p {
             color: var(--text-secondary);
          }

          .success-text {
             color: var(--accent-success) !important;
          }

          .text-success { color: var(--accent-success); }
          .mt-2 { margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; justify-content: center; }
          .mt-4 { margin-top: 1rem; }
          .mt-6 { margin-top: 1.5rem; }
          
          .error-text { color: var(--accent-danger); font-size: 0.9rem; }
          .hint { font-size: 0.85rem; }
          
          .spinner { animation: spin 1s linear infinite; }
          .animate-scale-in { animation: scaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
          
          @keyframes spin { 100% { transform: rotate(360deg); } }
          @keyframes scaleIn {
             0% { transform: scale(0.9); opacity: 0; }
             100% { transform: scale(1); opacity: 1; }
          }
       `}</style>
    </div>
  );
};
