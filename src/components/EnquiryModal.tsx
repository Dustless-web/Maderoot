import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';

interface Props {
  productId?: number;
  productTitle?: string;
  artisanId?: number;
  makerName?: string;
  defaultKind?: 'enquiry' | 'custom_request';
  onClose: () => void;
}

export function EnquiryModal({ productId, productTitle, artisanId, makerName, defaultKind = 'custom_request', onClose }: Props) {
  const { user } = useAuth();
  const toast = useToast();
  const [kind, setKind] = useState<'enquiry' | 'custom_request'>(defaultKind);
  const [senderName, setSenderName] = useState(user?.name || '');
  const [senderEmail, setSenderEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState(
    productTitle
      ? defaultKind === 'custom_request'
        ? `Custom request: ${productTitle}`
        : `Question about ${productTitle}`
      : makerName
        ? `Commission enquiry for ${makerName}`
        : 'Enquiry',
  );
  const [message, setMessage] = useState('');
  const [customDetails, setCustomDetails] = useState('');
  const [budget, setBudget] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ message: string }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          productId,
          artisanId,
          senderName,
          senderEmail,
          kind,
          subject,
          message,
          customDetails,
          budget,
        }),
      });
      toast.push(res.message);
      onClose();
    } catch (err: any) {
      toast.push(err?.message || 'Could not send enquiry.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Enquire or request customisation">
        <div className="row-between mb-4">
          <div>
            <span className="eyebrow">{makerName ? `To ${makerName}` : 'Direct to Maker'}</span>
            <h3 style={{ fontSize: '1.5rem', marginTop: 4 }}>
              {kind === 'custom_request' ? 'Request a Custom Piece' : 'Send an Enquiry'}
            </h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <div className="row mb-4" style={{ gap: 8 }}>
          <button
            type="button"
            className={`choice-btn${kind === 'custom_request' ? ' active' : ''}`}
            onClick={() => setKind('custom_request')}
          >
            Custom Request
          </button>
          <button
            type="button"
            className={`choice-btn${kind === 'enquiry' ? ' active' : ''}`}
            onClick={() => setKind('enquiry')}
          >
            General Enquiry
          </button>
        </div>

        <form onSubmit={submit} className="stack">
          <div className="form-grid-2">
            <div className="field">
              <label>Your name</label>
              <input className="input" required value={senderName} onChange={(e) => setSenderName(e.target.value)} />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" required value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label>Subject</label>
            <input className="input" required value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>

          {kind === 'custom_request' && (
            <div className="form-grid-2">
              <div className="field">
                <label>Preferred size, colour or inscription</label>
                <input
                  className="input"
                  value={customDetails}
                  onChange={(e) => setCustomDetails(e.target.value)}
                  placeholder="e.g. Set of 6 in forest ash, engraved"
                />
              </div>
              <div className="field">
                <label>Approximate budget (optional)</label>
                <input
                  className="input"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. ₹3,000 – ₹5,000"
                />
              </div>
            </div>
          )}

          <div className="field">
            <label>Message for the maker</label>
            <textarea
              className="textarea"
              required
              minLength={12}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share what you have in mind, timeline or gifting occasion…"
            />
          </div>

          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" disabled={busy} className="btn btn-primary">
              {busy ? 'Sending…' : kind === 'custom_request' ? 'Send Custom Request' : 'Send Enquiry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
