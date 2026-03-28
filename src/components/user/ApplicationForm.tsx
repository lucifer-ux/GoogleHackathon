import { useState, useEffect } from 'react';
import type { CombinedExtraction } from './DocumentUploader';
import { PoweredByGoogle } from '../shared/PoweredByGoogle';

export interface ApplicationFormData {
  name: string;
  fatherName: string;
  dob: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  panNumber: string;
  aadharNumber: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  loanPurpose: string;
  monthlyIncome: string;
  employmentType: string;
}

interface Props {
  extractedData: CombinedExtraction;
  onSuccess: (data: ApplicationFormData) => void;
}

const EMPLOYMENT_TYPES = ['Salaried', 'Self-Employed', 'Business Owner', 'Freelancer', 'Student', 'Retired', 'Other'];
const LOAN_PURPOSES = ['Personal Use', 'Home Renovation', 'Medical Emergency', 'Education', 'Business Expansion', 'Vehicle Purchase', 'Wedding', 'Travel', 'Debt Consolidation', 'Other'];

export const ApplicationForm = ({ extractedData, onSuccess }: Props) => {
  const [formData, setFormData] = useState<ApplicationFormData>({
    name: '', fatherName: '', dob: '', address: '', city: '', state: '',
    pincode: '', panNumber: '', aadharNumber: '', accountNumber: '',
    ifscCode: '', bankName: '', loanPurpose: '', monthlyIncome: '', employmentType: ''
  });
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const pan = extractedData.panData;
    const aadhar = extractedData.aadharData;
    setFormData(prev => ({
      ...prev,
      name: aadhar?.name || pan?.name || '',
      dob: aadhar?.dob || pan?.dob || '',
      address: aadhar?.address || pan?.address || '',
      panNumber: pan?.maskedId || '',
      aadharNumber: aadhar?.maskedId || '',
    }));
  }, [extractedData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (consent) onSuccess(formData);
  };

  return (
    <div className="form-wrapper animate-fade-in">
      <div className="step-header">
        <h3>Confirm Your Details</h3>
        <p>Your information has been pre-filled from your documents. Please review and correct anything if needed.</p>
        <PoweredByGoogle service="Google Cloud" />
      </div>

      <form className="application-form glass-panel" onSubmit={handleSubmit}>
        {/* Personal Information */}
        <div className="form-section">
          <h4 className="section-title">Personal Information</h4>
          <div className="form-row-2">
            <div className="form-group">
              <label>Full Legal Name *</label>
              <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="As per PAN card" />
            </div>
            <div className="form-group">
              <label>Father's Name *</label>
              <input required type="text" name="fatherName" value={formData.fatherName} onChange={handleChange} placeholder="As per ID document" />
            </div>
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Date of Birth *</label>
              <input required type="text" name="dob" value={formData.dob} onChange={handleChange} placeholder="DD/MM/YYYY" />
            </div>
            <div className="form-group">
              <label>Employment Type *</label>
              <select required name="employmentType" value={formData.employmentType} onChange={handleChange}>
                <option value="">Select type</option>
                {EMPLOYMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Monthly Income (₹) *</label>
            <input required type="number" name="monthlyIncome" value={formData.monthlyIncome} onChange={handleChange} placeholder="e.g. 75000" min="0" />
          </div>
        </div>

        {/* Documents */}
        <div className="form-section">
          <h4 className="section-title">Document Details</h4>
          <div className="form-row-2">
            <div className="form-group">
              <label>PAN Number *</label>
              <input required type="text" name="panNumber" value={formData.panNumber} onChange={handleChange} placeholder="ABCDE1234F" maxLength={10} style={{ textTransform: 'uppercase' }} />
            </div>
            <div className="form-group">
              <label>Aadhar Number *</label>
              <input required type="text" name="aadharNumber" value={formData.aadharNumber} onChange={handleChange} placeholder="XXXX-XXXX-XXXX" />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="form-section">
          <h4 className="section-title">Current Address</h4>
          <div className="form-group">
            <label>Street Address *</label>
            <textarea required name="address" rows={2} value={formData.address} onChange={handleChange} placeholder="Flat / Building / Street" />
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label>City *</label>
              <input required type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City" />
            </div>
            <div className="form-group">
              <label>State *</label>
              <input required type="text" name="state" value={formData.state} onChange={handleChange} placeholder="State" />
            </div>
            <div className="form-group">
              <label>Pincode *</label>
              <input required type="text" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="6-digit PIN" maxLength={6} />
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div className="form-section">
          <h4 className="section-title">Bank Details (For Loan Disbursement)</h4>
          <div className="form-row-2">
            <div className="form-group">
              <label>Bank Name *</label>
              <input required type="text" name="bankName" value={formData.bankName} onChange={handleChange} placeholder="e.g. HDFC Bank" />
            </div>
            <div className="form-group">
              <label>IFSC Code *</label>
              <input required type="text" name="ifscCode" value={formData.ifscCode} onChange={handleChange} placeholder="e.g. HDFC0001234" style={{ textTransform: 'uppercase' }} />
            </div>
          </div>
          <div className="form-group">
            <label>Account Number *</label>
            <input required type="password" name="accountNumber" value={formData.accountNumber} onChange={handleChange} placeholder="Enter your target bank account number" />
          </div>
        </div>

        {/* Loan Details */}
        <div className="form-section">
          <h4 className="section-title">Loan Details</h4>
          <div className="form-group">
            <label>Purpose of Loan *</label>
            <select required name="loanPurpose" value={formData.loanPurpose} onChange={handleChange}>
              <option value="">Select purpose</option>
              {LOAN_PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Consent */}
        <div className="consent-box">
          <label className="checkbox-label">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
            <span>I consent to a credit bureau report pull and authorize processing of the above data to determine my loan eligibility. I confirm that all information provided is accurate.</span>
          </label>
        </div>

        <div className="action-row">
          <button type="submit" className="btn-primary" disabled={!consent}>
            Fetch Loan Offers →
          </button>
        </div>
      </form>

      <style>{`
        .form-wrapper { width: 100%; max-width: 680px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; }
        .step-header { text-align: center; }
        .step-header h3 { font-size: 1.5rem; }
        .step-header p { color: var(--text-secondary); margin-top: 0.5rem; }

        .application-form { padding: 0; display: flex; flex-direction: column; overflow: hidden; }

        .form-section {
          padding: 1.5rem 2rem;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .form-section:last-of-type { border-bottom: none; }

        .section-title {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          color: var(--accent-primary);
          margin-bottom: 0.25rem;
        }

        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group label { font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); }

        .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }

        @media (max-width: 600px) {
          .form-row-2, .form-row-3 { grid-template-columns: 1fr; }
          .form-section { padding: 1.25rem 1rem; }
        }

        textarea { resize: vertical; }

        .consent-box {
          padding: 1.25rem 2rem;
          background: var(--bg-tertiary);
          border-top: 1px solid var(--border-color);
        }

        .checkbox-label { display: flex; align-items: flex-start; gap: 0.75rem; cursor: pointer; }
        .checkbox-label input { margin-top: 0.2rem; }
        .checkbox-label span { font-size: 0.88rem; color: var(--text-secondary); line-height: 1.5; }

        .action-row { display: flex; justify-content: center; padding: 1.5rem 2rem; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
};
