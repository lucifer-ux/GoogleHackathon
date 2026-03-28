import { useState, useEffect } from 'react';
import type { CombinedExtraction } from './DocumentUploader';

export interface ApplicationFormData {
  name: string;
  dob: string;
  address: string;
  panNumber: string;
  accountNumber: string;
}

interface Props {
  extractedData: CombinedExtraction;
  onSuccess: (data: ApplicationFormData) => void;
}

export const ApplicationForm = ({ extractedData, onSuccess }: Props) => {
  const [formData, setFormData] = useState<ApplicationFormData>({
    name: '',
    dob: '',
    address: '',
    panNumber: '',
    accountNumber: ''
  });
  
  const [consent, setConsent] = useState(false);

  // Pre-fill data if available from the extraction phases
  useEffect(() => {
    // Favor Aadhar directly for address/DOB if available, otherwise PAN.
    const pan = extractedData.panData;
    const aadhar = extractedData.aadharData;

    setFormData({
      name: aadhar?.name || pan?.name || '',
      dob: aadhar?.dob || pan?.dob || '',
      address: aadhar?.address || pan?.address || '',
      panNumber: pan?.maskedId || '', // In a real app we'd keep unmasked ID securely, but masked is spec'd here
      accountNumber: ''
    });
  }, [extractedData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (consent) {
      onSuccess(formData);
    }
  };

  return (
    <div className="form-wrapper animate-fade-in">
       <div className="step-header">
        <h3>Confirm Your Details</h3>
        <p>Please verify your auto-filled information and provide your disbursement account number.</p>
      </div>

      <form className="application-form glass-panel" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Legal Name</label>
          <input required type="text" name="name" value={formData.name} onChange={handleChange} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Date of Birth</label>
            <input required type="text" name="dob" value={formData.dob} onChange={handleChange} placeholder="DD/MM/YYYY" />
          </div>
          <div className="form-group">
            <label>PAN Number</label>
            <input required type="text" name="panNumber" value={formData.panNumber} onChange={handleChange} />
          </div>
        </div>

        <div className="form-group">
          <label>Current Address</label>
          <textarea required name="address" rows={3} value={formData.address} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Bank Account Number (For Disbursement)</label>
          <input required type="password" name="accountNumber" value={formData.accountNumber} onChange={handleChange} placeholder="Enter your target Bank Account Number" />
        </div>

        <div className="consent-box">
          <label className="checkbox-label">
            <input 
               type="checkbox" 
               checked={consent} 
               onChange={(e) => setConsent(e.target.checked)} 
            />
            <span>I consent to pulling my credit bureau report and processing this data to determine my loan eligibility.</span>
          </label>
        </div>

        <div className="action-row">
           <button type="submit" className="btn-primary" disabled={!consent}>
             Fetch Bureau Offers
           </button>
        </div>
      </form>

      <style>{`
        .form-wrapper {
          width: 100%;
          max-width: 600px;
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

        .application-form {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        textarea {
          resize: vertical;
        }

        .consent-box {
          margin-top: 1rem;
          padding: 1rem;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
        }

        .checkbox-label {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          cursor: pointer;
        }

        .checkbox-label input {
          margin-top: 0.25rem;
        }

        .checkbox-label span {
          font-size: 0.9rem;
          color: var(--text-primary);
          line-height: 1.4;
        }

        .action-row {
          display: flex;
          justify-content: center;
          margin-top: 1rem;
        }
      `}</style>
    </div>
  );
};
