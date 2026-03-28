import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { DocumentUploader } from '../components/user/DocumentUploader';
import type { CombinedExtraction } from '../components/user/DocumentUploader';
import { ApplicationForm } from '../components/user/ApplicationForm';
import type { ApplicationFormData } from '../components/user/ApplicationForm';
import { OfferSelection } from '../components/user/OfferSelection';
import { SelfieCapture } from '../components/user/SelfieCapture';
import { MandateSetup } from '../components/user/MandateSetup';
import { AgreementView } from '../components/user/AgreementView';
import { OTPVerification } from '../components/user/OTPVerification';
import { submitApplicantToSheet } from '../services/sheetsService';
import { createCalendarMeeting } from '../services/calendarService';
import { insertLoanEvent } from '../services/bigQueryService';
import { CheckCircle2, FileText, CheckSquare, Gift, Camera, CreditCard, ShieldCheck, KeyRound } from 'lucide-react';

type Step = 'DOCUMENTS' | 'FORM' | 'OFFERS' | 'KYC_SELFIE' | 'MANDATE' | 'AGREEMENT' | 'OTP' | 'FINISHED';

// Map steps to an index for progress tracking
const STEP_ORDER: Step[] = ['DOCUMENTS', 'FORM', 'OFFERS', 'KYC_SELFIE', 'MANDATE', 'AGREEMENT', 'OTP', 'FINISHED'];

// Steps configuration - defined outside component to avoid recreating on each render
const stepsConfig = [
  { id: 'DOCUMENTS', label: 'Docs', icon: <FileText size={16}/> },
  { id: 'FORM', label: 'Details', icon: <CheckSquare size={16}/> },
  { id: 'OFFERS', label: 'Offers', icon: <Gift size={16}/> },
  { id: 'KYC_SELFIE', label: 'KYC', icon: <Camera size={16}/> },
  { id: 'MANDATE', label: 'Mandate', icon: <CreditCard size={16}/> },
  { id: 'AGREEMENT', label: 'Terms', icon: <ShieldCheck size={16}/> },
  { id: 'OTP', label: 'Verify', icon: <KeyRound size={16}/> },
];

// Generate a unique event ID using crypto.randomUUID if available, fallback to Math.random
const generateEventId = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36).substring(0, 6);
};

export const UserDashboard = () => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<Step>('DOCUMENTS');
  
  // Application State
  const [documentData, setDocumentData] = useState<CombinedExtraction | null>(null);
  const [formData, setFormData] = useState<ApplicationFormData | null>(null);
  const [offerSelected, setOfferSelected] = useState<string>('');

  const handleFinalSubmission = async () => {
    if (!formData || !user) return;
    const eventId = generateEventId();

    // Calculate meeting time (next day at 10 AM)
    const startDateTime = new Date();
    startDateTime.setDate(startDateTime.getDate() + 1);
    startDateTime.setHours(10, 0, 0, 0);
    const endDateTime = new Date(startDateTime.getTime() + 30 * 60000);
    const loanAmountNum = parseInt(offerSelected.replace(/[^0-9]/g, '')) || 0;

    // Prepare all API calls
    const sheetPromise = submitApplicantToSheet({
      id: eventId,
      name: formData.name,
      email: user.email,
      documentType: documentData?.panData ? 'PAN' : 'UNKNOWN',
      maskedId: formData.panNumber,
      loanStatus: 'PROCESSING',
      submittedAt: new Date().toISOString()
    }, user.accessToken);

    const bigQueryPromise = insertLoanEvent({
      eventId,
      userId: user.email,
      loanType: formData.loanPurpose || 'Personal',
      loanAmount: loanAmountNum,
      loanStatus: 'PROCESSING',
      region: formData.city || 'Unknown',
      state: formData.state || 'Unknown',
      panMasked: formData.panNumber,
      documentType: documentData?.panData ? 'PAN' : 'UNKNOWN',
      offerSelected,
      requiresAgentHelp: false,
      submittedAt: new Date().toISOString()
    }, user.accessToken);

    const calendarPromise = createCalendarMeeting({
      summary: `Loan Verification Call: ${formData.name}`,
      description: `KYC & Mandate verified. Auto-scheduled discussion for ${offerSelected}.`,
      startDateTime: startDateTime.toISOString(),
      endDateTime: endDateTime.toISOString(),
      attendees: [{ email: user.email }]
    }, user.accessToken);

    // Execute all API calls in parallel using Promise.allSettled
    // This ensures partial failures don't block other operations
    const results = await Promise.allSettled([
      sheetPromise,
      bigQueryPromise,
      calendarPromise
    ]);

    // Log any failures for monitoring
    const [sheetResult, bigQueryResult, calendarResult] = results;
    if (sheetResult.status === 'rejected') {
      console.error('Google Sheets submission failed:', sheetResult.reason);
    }
    if (bigQueryResult.status === 'rejected') {
      console.error('BigQuery event logging failed:', bigQueryResult.reason);
    }
    if (calendarResult.status === 'rejected') {
      console.error('Calendar meeting creation failed:', calendarResult.reason);
    }

    setCurrentStep('FINISHED');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'DOCUMENTS':
        return <DocumentUploader onSuccess={(data) => {
           setDocumentData(data);
           setCurrentStep('FORM');
        }} />;
      case 'FORM':
        return <ApplicationForm extractedData={documentData!} onSuccess={(data) => {
           setFormData(data);
           setCurrentStep('OFFERS');
        }} />;
      case 'OFFERS':
        return <OfferSelection extractedData={documentData} onSuccess={(offer) => {
           setOfferSelected(offer);
           setCurrentStep('KYC_SELFIE');
        }} />;
      case 'KYC_SELFIE':
        return <SelfieCapture onSuccess={() => setCurrentStep('MANDATE')} />;
      case 'MANDATE':
        return <MandateSetup offerSelected={offerSelected} onSuccess={() => setCurrentStep('AGREEMENT')} />;
      case 'AGREEMENT':
        return <AgreementView offerSelected={offerSelected} onAccept={() => setCurrentStep('OTP')} />;
      case 'OTP':
        return <OTPVerification onSuccess={handleFinalSubmission} />;
      case 'FINISHED':
        return (
           <div className="text-center animate-fade-in" style={{ padding: '4rem 0' }}>
               <CheckCircle2 size={64} className="text-success mx-auto mb-4" />
               <h2>Application Complete</h2>
               <p className="text-secondary mt-2">Your loan is currently processing. We've auto-scheduled a Google Meet invite on your calendar for final verification.</p>
           </div>
        );
    }
  };

  const isCompleted = (stepIndex: number) => {
    const currentIndex = STEP_ORDER.indexOf(currentStep);
    return currentIndex > stepIndex;
  };
  const isActive = (step: Step) => currentStep === step;

  return (
    <div className="user-dashboard animate-fade-in">
      <header className="dashboard-header">
        <div className="header-greeting">
          <h2>Apply for a Loan, {user?.name?.split(' ')[0]}</h2>
          <p>Follow the steps below to complete your hassle-free application process.</p>
        </div>
      </header>

      <div className="dashboard-content">
        <aside className="stepper glass-panel flex-col">
          {stepsConfig.map((s, idx) => (
             <div key={s.id} className={`step-item ${isActive(s.id as Step) ? 'active' : ''} ${isCompleted(idx) ? 'completed' : ''}`}>
               <div className="step-icon">
                 {isCompleted(idx) ? <CheckCircle2 size={16} /> : s.icon}
               </div>
               <span>{s.label}</span>
             </div>
          ))}
        </aside>

        <section className="step-content card">
           {renderStepContent()}
        </section>
      </div>

      <style>{`
        .dashboard-header {
          margin-bottom: 2rem;
        }

        .dashboard-header h2 { font-size: 2rem; }
        .text-success { color: var(--accent-success); }
        .mb-4 { margin-bottom: 1rem; }
        .mt-2 { margin-top: 0.5rem; }

        .dashboard-content {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .dashboard-content { grid-template-columns: 1fr; }
          .stepper { flex-direction: row; overflow-x: auto; }
        }

        .stepper {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          align-self: start;
        }

        .step-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border-radius: var(--border-radius-sm);
          font-weight: 500;
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          font-size: 0.95rem;
        }

        .step-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          color: var(--text-muted);
        }

        .step-item.active {
          background-color: var(--bg-tertiary);
          color: var(--accent-primary);
        }
        
        .step-item.active .step-icon {
          background-color: var(--accent-primary);
          color: white;
          border-color: var(--accent-primary);
        }

        .step-item.completed { color: var(--accent-primary); }
        .step-item.completed .step-icon {
          background-color: transparent;
          color: var(--accent-success);
          border-color: transparent;
        }

        .step-content {
           background-color: var(--bg-primary);
           min-height: 500px;
           display: flex;
           flex-direction: column;
           align-items: center;
           justify-content: center;
           padding: 2.5rem 1rem;
           border: 1px solid var(--border-color);
           border-radius: var(--border-radius-md);
        }
      `}</style>
    </div>
  );
};
