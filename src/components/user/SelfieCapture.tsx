import { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { checkSelfieLighting } from '../../services/geminiService';
import { Camera, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { PoweredByGoogle } from '../shared/PoweredByGoogle';

interface Props {
  onSuccess: () => void;
}

export const SelfieCapture = ({ onSuccess }: Props) => {
  const webcamRef = useRef<Webcam>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'PASS' | 'FAIL'>('IDLE');
  const [reason, setReason] = useState<string>('');

  const capture = useCallback(() => {
    const image = webcamRef.current?.getScreenshot();
    if (image) {
      setImageSrc(image);
    }
  }, [webcamRef]);

  const removeImage = () => {
    setImageSrc(null);
    setStatus('IDLE');
    setReason('');
  };

  const analyzeImage = async () => {
    if (!imageSrc) return;
    setLoading(true);
    setStatus('IDLE');
    
    const result = await checkSelfieLighting(imageSrc);
    if (result.passed) {
      setStatus('PASS');
      setTimeout(() => onSuccess(), 1500); // Give them time to read success
    } else {
      setStatus('FAIL');
      setReason(result.reason || 'Lighting failed checks.');
    }
    setLoading(false);
  };

  return (
    <div className="selfie-capture-wrapper">
      <div className="step-header">
        <h3>Selfie Verification</h3>
        <p>Please take a clear selfie in a well-lit environment. Our AI layer will analyze lighting quality.</p>
        <PoweredByGoogle service="Gemini AI" />
      </div>

      <div className="webcam-container glass-panel">
        {!imageSrc ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="webcam-video"
              videoConstraints={{ facingMode: "user" }}
            />
            <button className="btn-primary overlay-btn" onClick={capture}>
              <Camera size={20} /> Capture Selfie
            </button>
          </>
        ) : (
          <div className="preview-container">
            <img src={imageSrc} alt="Selfie Preview" className="webcam-video" />
            <div className="action-buttons">
              <button className="btn-secondary" onClick={removeImage} disabled={loading}>
                Retake
              </button>
              <button className="btn-primary" onClick={analyzeImage} disabled={loading}>
                {loading ? <Loader2 className="spinner" size={20} /> : 'Analyze Quality'}
              </button>
            </div>
          </div>
        )}
      </div>

      {status === 'PASS' && (
        <div className="status-alert success animate-fade-in">
          <CheckCircle size={24} />
          <span>Lighting check passed! Proceeding...</span>
        </div>
      )}

      {status === 'FAIL' && (
        <div className="status-alert error animate-fade-in">
          <XCircle size={24} />
          <span>{reason}</span>
        </div>
      )}

      <style>{`
        .selfie-capture-wrapper {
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

        .webcam-container {
          position: relative;
          overflow: hidden;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 300px;
        }

        .webcam-video {
          width: 100%;
          height: auto;
          border-radius: var(--border-radius-sm);
        }

        .overlay-btn {
          position: absolute;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10;
        }

        .preview-container {
          width: 100%;
          position: relative;
        }

        .action-buttons {
          position: absolute;
          bottom: 1.5rem;
          width: 100%;
          display: flex;
          justify-content: center;
          gap: 1rem;
        }

        .btn-secondary {
          background-color: var(--bg-secondary);
          color: var(--text-primary);
          padding: 0.75rem 1.5rem;
          border-radius: var(--border-radius-sm);
          border: 1px solid var(--border-color);
          cursor: pointer;
          font-weight: 500;
        }

        .status-alert {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          border-radius: var(--border-radius-sm);
          font-weight: 500;
        }

        .status-alert.success {
          background-color: rgba(16, 185, 129, 0.1);
          color: var(--accent-success);
          border: 1px solid var(--accent-success);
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
