import { useState, useRef } from 'react';
import { translateText, synthesizeSpeech } from '../../services/googleCloudService';
import { explainAgreement } from '../../services/geminiService';
import { FileText, Globe, Volume2, Loader2, Square } from 'lucide-react';
import { PoweredByGoogle } from '../shared/PoweredByGoogle';

interface Props {
  onAccept: () => void;
  offerSelected: string;
}

const LANGUAGES = [
  { code: 'en', label: 'English', voiceCode: 'en-US' },
  { code: 'hi', label: 'Hindi (हिंदी)', voiceCode: 'hi-IN' },
  { code: 'es', label: 'Spanish (Español)', voiceCode: 'es-US' },
  { code: 'bn', label: 'Bengali (বাংলা)', voiceCode: 'bn-IN' }
];

const RAW_AGREEMENT = `
This Loan Agreement (the "Agreement") is made effective as of the date of electronic acceptance. 
1. The Borrower agrees to repay the principal amount requested plus applicable interest.
2. The Borrower authorizes auto-debit of equal monthly installments (EMI) via the previously setup UPI Payment Mandate.
3. In case of default or insufficient funds, a penalty fee of 2% per month will be levied.
4. The Lender reserves the right to cancel the disbursement prior to fund transfer at its sole discretion if KYC checks fail.
`;

export const AgreementView = ({ onAccept, offerSelected }: Props) => {
   const [langCode, setLangCode] = useState('en');
   const [loading, setLoading] = useState(false);
   const [explaining, setExplaining] = useState(false);
   const [explanation, setExplanation] = useState<string>('');
   
   const [audioPlaying, setAudioPlaying] = useState(false);
   const audioRef = useRef<HTMLAudioElement | null>(null);

   const handleExplain = async () => {
       setExplaining(true);
       setExplanation('');
       
       try {
           // 1. Get Summary from Gemini (always in English base)
           const baseSummaryMsg = await explainAgreement(RAW_AGREEMENT);
           
           // 2. Translate into User's Language
           const translatedMsg = await translateText(baseSummaryMsg, langCode);
           setExplanation(translatedMsg);

           // 3. Optional: Automatically fetch the Text-To-Speech audio
           const targetLangConfig = LANGUAGES.find(l => l.code === langCode);
           if (targetLangConfig) {
              const audioBase64 = await synthesizeSpeech(translatedMsg, targetLangConfig.voiceCode);
              
              if (audioBase64 && audioBase64 !== 'mock_audio_base64_string') {
                 // Convert base64 MP3 to Blob URL to play
                 const audioSrc = `data:audio/mp3;base64,${audioBase64}`;
                 if (audioRef.current) {
                    audioRef.current.src = audioSrc;
                 }
              }
           }
       } catch (error) {
           console.error("Explanation Flow Error:", error);
           setExplanation("Sorry, unable to process the translation at this time.");
       } finally {
           setExplaining(false);
       }
   };

   const toggleAudio = () => {
       if (audioRef.current) {
           if (audioPlaying) {
               audioRef.current.pause();
               setAudioPlaying(false);
           } else {
               audioRef.current.play();
               setAudioPlaying(true);
           }
       }
   };

   return (
    <div className="agreement-wrapper animate-fade-in">
       <div className="step-header">
           <h3>Loan Agreement</h3>
           <p>Review the terms and conditions for your {offerSelected} facility.</p>
           <PoweredByGoogle service="Google Cloud" />
       </div>

       <div className="agreement-card glass-panel">
          <div className="raw-text">
             <FileText size={20} className="text-secondary" />
             <p>{RAW_AGREEMENT}</p>
          </div>

          <div className="explanation-section">
             <div className="toolbar">
                <div className="lang-selector">
                   <Globe size={18} />
                   <select value={langCode} onChange={e => setLangCode(e.target.value)} disabled={explaining || audioPlaying}>
                       {LANGUAGES.map(l => (
                           <option key={l.code} value={l.code}>{l.label}</option>
                       ))}
                   </select>
                </div>
                
                <button className="btn-secondary" onClick={handleExplain} disabled={explaining}>
                    {explaining ? <Loader2 size={16} className="spinner" /> : 'Explain with AI'}
                </button>
             </div>

             {explanation && (
                <div className="explanation-box animate-fade-in">
                    <p className="translated-text">{explanation}</p>
                    
                    {/* Hidden Audio Element */}
                    <audio ref={audioRef} onEnded={() => setAudioPlaying(false)} />
                    
                    <button className="btn-icon circle-btn" onClick={toggleAudio} title="Read Aloud (TTS)">
                       {audioPlaying ? <Square size={18} /> : <Volume2 size={18} />}
                    </button>
                </div>
             )}
          </div>
       </div>

       <div className="action-row">
           <button className="btn-primary btn-accept" onClick={() => {
              setLoading(true);
              setTimeout(() => {
                  setLoading(false);
                  onAccept();
              }, 800);
           }} disabled={loading}>
              {loading ? <Loader2 size={20} className="spinner" /> : 'I Accept the Agreement'}
           </button>
       </div>

       <style>{`
          .agreement-wrapper {
             width: 100%;
             max-width: 700px;
             margin: 0 auto;
             display: flex;
             flex-direction: column;
             gap: 2rem;
          }

          .step-header { text-align: center; }
          .step-header h3 { font-size: 1.5rem; }

          .agreement-card {
             display: flex;
             flex-direction: column;
             overflow: hidden;
          }

          .raw-text {
             padding: 2rem;
             background-color: var(--bg-tertiary);
             font-size: 0.9rem;
             line-height: 1.6;
             color: var(--text-secondary);
             max-height: 300px;
             overflow-y: auto;
             border-bottom: 1px solid var(--border-color);
          }

          .explanation-section {
             padding: 1.5rem 2rem;
             display: flex;
             flex-direction: column;
             gap: 1.5rem;
          }

          .toolbar {
             display: flex;
             justify-content: space-between;
             align-items: center;
             gap: 1rem;
             flex-wrap: wrap;
          }

          .lang-selector {
             display: flex;
             align-items: center;
             gap: 0.5rem;
             color: var(--text-secondary);
          }

          .lang-selector select {
             background: transparent;
             border: 1px solid var(--border-color);
             padding: 0.25rem 0.5rem;
             border-radius: var(--border-radius-sm);
             font-size: 0.9rem;
          }

          .explanation-box {
             padding: 1rem;
             background-color: rgba(79, 70, 229, 0.05); /* very soft primary */
             border-left: 3px solid var(--accent-primary);
             border-radius: 0 var(--border-radius-sm) var(--border-radius-sm) 0;
             display: flex;
             align-items: flex-start;
             gap: 1rem;
          }

          .translated-text {
             font-size: 0.95rem;
             color: var(--text-primary);
             line-height: 1.5;
             flex: 1;
             font-weight: 500;
          }

          .circle-btn {
             width: 36px;
             height: 36px;
             border-radius: 50%;
             background: var(--bg-secondary);
             color: var(--accent-primary);
             display: flex;
             align-items: center;
             justify-content: center;
             flex-shrink: 0;
             border: 1px solid var(--border-color);
             cursor: pointer;
             transition: all var(--transition-fast);
          }

          .circle-btn:hover {
             background: var(--accent-primary);
             color: white;
          }

          .action-row {
             display: flex;
             justify-content: center;
          }

          .btn-accept {
             padding: 1rem 3rem;
             font-size: 1.1rem;
          }

          .spinner { animation: spin 1s linear infinite; }
          @keyframes spin { 100% { transform: rotate(360deg); } }
       `}</style>
    </div>
   );
};
