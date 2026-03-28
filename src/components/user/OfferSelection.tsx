import { useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';

interface Props {
  onSuccess: (offerSelected: string) => void;
  extractedData: any;
}

export const OfferSelection = ({ onSuccess, extractedData }: Props) => {
  const [selected, setSelected] = useState<number | null>(null);

  const offers = [
    { id: 1, amount: '$5,000', apr: '5.99%', terms: '24 Months', type: 'Personal' },
    { id: 2, amount: '$15,000', apr: '7.50%', terms: '60 Months', type: 'Auto' },
    { id: 3, amount: '$50,000', apr: '6.25%', terms: '120 Months', type: 'Home Improvement' }
  ];

  return (
    <div className="offers-wrapper animate-fade-in">
      <div className="step-header">
         <h3>Pre-Approved Offers</h3>
         <p>Based on the successful verification of your {extractedData.documentType} ({extractedData.maskedId}), you are pre-approved!</p>
      </div>

      <div className="offers-grid">
        {offers.map((offer) => (
          <div 
            key={offer.id} 
            className={`offer-card glass-panel ${selected === offer.id ? 'selected' : ''}`}
            onClick={() => setSelected(offer.id)}
          >
            <div className="offer-type">
              <FileText size={20} className="text-accent" />
              <span>{offer.type} Loan</span>
            </div>
            
            <div className="offer-amount">{offer.amount}</div>
            
            <div className="offer-details">
              <div className="detail-item">
                <span className="label">APR</span>
                <span className="value">{offer.apr}</span>
              </div>
              <div className="detail-item">
                <span className="label">Terms</span>
                <span className="value">{offer.terms}</span>
              </div>
            </div>

            {selected === offer.id && (
               <div className="selected-indicator">
                 <CheckCircle2 size={24} />
               </div>
            )}
          </div>
        ))}
      </div>

      <div className="action-row">
        <button 
          className="btn-primary" 
          disabled={selected === null} 
          onClick={() => onSuccess(`${offers.find(o => o.id === selected)?.amount} - ${offers.find(o => o.id === selected)?.type}`)}
        >
          Select & Continues
        </button>
      </div>

      <style>{`
        .offers-wrapper {
          width: 100%;
          max-width: 800px;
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

        .offers-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.5rem;
        }

        .offer-card {
          padding: 1.5rem;
          cursor: pointer;
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          transition: all var(--transition-normal);
          border: 2px solid transparent;
        }

        .offer-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
        }

        .offer-card.selected {
          border-color: var(--accent-primary);
          background-color: var(--bg-tertiary);
        }

        .offer-type {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .text-accent { color: var(--accent-primary); }

        .offer-amount {
          font-size: 2.25rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .offer-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-top: auto;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
        }

        .detail-item .label { color: var(--text-muted); }
        .detail-item .value { font-weight: 600; color: var(--text-primary); }

        .selected-indicator {
          position: absolute;
          top: -10px;
          right: -10px;
          color: white;
          background-color: var(--accent-primary);
          border-radius: 50%;
          box-shadow: var(--shadow-sm);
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
