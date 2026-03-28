import { useState, useEffect } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { PoweredByGoogle } from '../shared/PoweredByGoogle';

interface Props {
  onSuccess: () => void;
  offerSelected: string;
}

export const MandateSetup = ({ onSuccess, offerSelected }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Example amount from the string "$5,000 - Personal" -> "5000"
  const amountToDisplay = offerSelected.split(' - ')[0].replace('$', '').replace(',', '') || '1000';

  useEffect(() => {
    // Only load the script if the browser doesn't already have GPay
    const script = document.createElement('script');
    script.src = 'https://pay.google.com/gp/p/js/pay.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => { document.body.removeChild(script); };
  }, []);

  const initiateGooglePay = async () => {
    setLoading(true);
    setError('');

    try {
      // Mocking the PaymentRequest API purely for hackathon visual context
      // A full GPay setup requires merchant registered credentials
      // We simulate a 2s delay as if the GPay UI was processing the mandate.
      await new Promise(res => setTimeout(res, 2000));
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Payment mandate setup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mandate-wrapper animate-fade-in">
       <div className="step-header">
        <h3>EMI Auto-Debit Setup</h3>
        <p>Set up your monthly repayment mandate securely using Google Pay UPI directly from your verified target account.</p>
        <PoweredByGoogle service="Google" />
      </div>

      <div className="card glass-panel text-center setup-box">
        <ShieldCheck size={48} className="text-success mx-auto" style={{ color: 'var(--accent-success)' }} />
        <h4>{offerSelected} Account Funding</h4>
        <p className="description">
          We will initiate a transaction of <strong>₹{amountToDisplay}</strong> equivalent to verify your auto-debit capability. Please authorize this via Google Pay.
        </p>

        <button className="gpay-btn" onClick={initiateGooglePay} disabled={loading}>
          {loading ? (
             <Loader2 size={24} className="spinner" />
          ) : (
            <>
               <span className="gpay-logo">G</span>
               <span className="gpay-text">Pay setup for ₹{amountToDisplay}/mo</span>
            </>
          )}
        </button>

        {error && <div className="error-text">{error}</div>}
      </div>

      <style>{`
        .mandate-wrapper {
          width: 100%;
          max-width: 500px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .step-header {
          text-align: center;
        }

        .step-header h3 {
          font-size: 1.5rem;
        }

        .step-header p {
          color: var(--text-secondary);
          margin-top: 0.5rem;
        }

        .setup-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 3rem 2rem;
        }

        .setup-box h4 {
          font-size: 1.25rem;
          color: var(--text-primary);
        }

        .description {
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .gpay-btn {
          background-color: #000;
          color: white;
          padding: 0.75rem 2rem;
          border-radius: 20px;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.1rem;
          font-weight: 500;
          transition: transform 0.2s ease;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.2);
        }

        .gpay-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px -2px rgb(0 0 0 / 0.3);
        }

        .gpay-logo {
          font-family: 'Product Sans', sans-serif;
          font-weight: 700;
          font-size: 1.3rem;
        }

        .gpay-text {
          font-family: 'Product Sans', sans-serif;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }
        
        .error-text {
          color: var(--accent-danger);
          font-size: 0.9rem;
          margin-top: 1rem;
        }

        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};
