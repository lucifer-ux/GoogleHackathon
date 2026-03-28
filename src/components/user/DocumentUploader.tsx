import { useState } from 'react';
import type { ChangeEvent as ReactChangeEvent } from 'react';
import { extractAndMaskDocument } from '../../services/geminiService';
import { UploadCloud, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { PoweredByGoogle } from '../shared/PoweredByGoogle';

export interface ExtractedData {
  name: string;
  documentType: string;
  maskedId: string;
  dob?: string;
  address?: string;
}

export interface CombinedExtraction {
  panData: ExtractedData | null;
  aadharData: ExtractedData | null;
}

interface Props {
  onSuccess: (data: CombinedExtraction) => void;
}

export const DocumentUploader = ({ onSuccess }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);

  // Flow State
  const [step, setStep] = useState<'PAN' | 'AADHAR'>('PAN');
  const [panData, setPanData] = useState<ExtractedData | null>(null);


  const handleFileChange = (e: ReactChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const processDocument = () => {
    if (!file) return;

    setLoading(true);
    setError('');

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const data = await extractAndMaskDocument(base64String);

      setLoading(false);
      
      if (data.documentType === 'UNKNOWN') {
        setError(`Could not verify document as ${step} Card. Please try a clearer image.`);
      } else {
        if (step === 'PAN') {
          setPanData(data);
          setStep('AADHAR');
          setFile(null); // Reset for next step
        } else {
          onSuccess({ panData, aadharData: data });
        }
      }
    };
    
    reader.onerror = () => {
      setLoading(false);
      setError('Failed to read file.');
    };

    reader.readAsDataURL(file);
  };

  const handleSkip = () => {
    if (step === 'AADHAR') {
      onSuccess({ panData, aadharData: null });
    }
  };

  return (
    <div className="doc-uploader-wrapper animate-fade-in">
       <div className="step-header">
        <h3>{step === 'PAN' ? 'Upload PAN Card' : 'Upload Aadhar Card'}</h3>
        <p>
          {step === 'PAN' 
            ? 'We need your PAN as the primary document to assess eligibility. Our AI masks the ID securely.' 
            : 'Optional: Upload your Aadhar Card to pre-fill your address and streamline KYC.'
          }
        </p>
        <PoweredByGoogle service="Gemini AI" />
      </div>

      <div className="upload-box glass-panel">
        {!file ? (
          <label className="upload-label">
            <input 
              type="file" 
              accept="image/jpeg, image/png, application/pdf" 
              onChange={handleFileChange} 
              className="hidden-input"
            />
            <UploadCloud size={48} className="upload-icon text-accent" />
            <span className="upload-text">Click to Upload or Drag & Drop</span>
            <span className="upload-hint">Supported formats: JPEG, PNG, PDF (Max 5MB)</span>
          </label>
        ) : (
          <div className="selected-file">
            <CheckCircle size={32} className="text-success" />
            <span className="file-name">{file.name}</span>
            <button className="btn-secondary" onClick={() => setFile(null)}>Remove</button>
            <button className="btn-primary" onClick={processDocument} disabled={loading}>
              {loading ? <Loader2 className="spinner" size={20} /> : `Extract ${step} Details`}
            </button>
          </div>
        )}
      </div>

      {step === 'AADHAR' && !file && (
        <div className="skip-actions">
           <button className="btn-secondary" onClick={handleSkip}>
             Skip Aadhar Upload <ArrowRight size={16} />
           </button>
        </div>
      )}

      {error && (
        <div className="status-alert error animate-fade-in">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <style>{`
        .doc-uploader-wrapper {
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
          color: var(--text-primary);
        }

        .step-header p {
          color: var(--text-secondary);
          margin-top: 0.5rem;
        }

        .upload-box {
          border: 2px dashed var(--border-color);
          border-radius: var(--border-radius-md);
          min-height: 250px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-normal);
        }

        .upload-box:hover {
          border-color: var(--accent-primary);
          background-color: var(--bg-tertiary);
        }

        .hidden-input {
          display: none;
        }

        .upload-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          cursor: pointer;
          width: 100%;
          height: 100%;
          padding: 2rem;
        }

        .upload-icon {
          color: var(--accent-primary);
        }

        .upload-text {
          font-weight: 500;
          color: var(--text-primary);
          font-size: 1.1rem;
        }

        .upload-hint {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .selected-file {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .file-name {
          font-weight: 600;
          color: var(--text-primary);
        }

        .skip-actions {
          display: flex;
          justify-content: center;
          margin-top: 0.5rem;
        }

        .text-success { color: var(--accent-success); }
        .text-accent { color: var(--accent-primary); }

        .btn-secondary {
          background: transparent;
          color: var(--text-muted);
          border: 1px solid var(--border-color);
          padding: 0.5rem 1rem;
          border-radius: var(--border-radius-sm);
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-secondary:hover {
           color: var(--accent-danger);
           border-color: var(--accent-danger);
        }

        .status-alert {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          border-radius: var(--border-radius-sm);
          font-weight: 500;
        }

        .status-alert.error {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--accent-danger);
          border: 1px solid var(--accent-danger);
        }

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
