import { useState, type FormEvent } from 'react';
import { X, Minus, Plus, Check } from 'lucide-react';
import { QUADRANT_POS } from '../hiven/constants';
import { EDITIONS } from '../hiven/content';

interface ShopDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ShopDrawer({ open, onClose }: ShopDrawerProps) {
  const [selectedId, setSelectedId] = useState<string>(EDITIONS[0].id);
  const [qty, setQty] = useState<number>(1);
  const [giftNote, setGiftNote] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [reservedRef, setReservedRef] = useState<string | null>(null);

  if (!open) return null;

  const selected = EDITIONS.find((e) => e.id === selectedId) ?? EDITIONS[0];
  const total = selected.price * qty;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address for your batch reservation.');
      return;
    }
    setError('');
    const code = `HV-${String(Math.floor(1040 + Math.random() * 8900))}`;
    setReservedRef(code);
  };

  const handleReset = () => {
    setReservedRef(null);
    setQty(1);
    setGiftNote('');
    setEmail('');
    setError('');
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Acquire HIVEN Raw Honey"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-head">
          <div>
            <p className="eyebrow">SEASONAL HARVEST</p>
            <h2 className="drawer-title">Acquire the Harvest</h2>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close harvest drawer"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {reservedRef ? (
          <div className="drawer-confirm">
            <div className="confirm-mark">
              <Check size={20} strokeWidth={1.5} />
            </div>
            <h3>Batch Reserved</h3>
            <p className="confirm-meta">
              Reference {reservedRef} · {qty} × {selected.name}
            </p>
            <p className="confirm-copy">
              A confirmation note and dispatch window for {selected.batch} have been prepared for{' '}
              <span>{email}</span>. Every jar is hand-waxed and shipped from our Zurich apothecary.
            </p>
            <div className="confirm-actions">
              <button type="button" className="btn-dark" onClick={onClose}>
                Return to Story
              </button>
              <button type="button" className="btn-ghost-dark" onClick={handleReset}>
                Reserve Another
              </button>
            </div>
          </div>
        ) : (
          <form className="drawer-body" onSubmit={handleSubmit} noValidate>
            <div className="edition-list" role="radiogroup" aria-label="Select honey edition">
              {EDITIONS.map((item) => {
                const active = item.id === selected.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`edition-item ${active ? 'active' : ''}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <span className="edition-thumb">
                      <i
                        style={{
                          backgroundImage: `url("${item.sheet}")`,
                          backgroundPosition: QUADRANT_POS[item.quadrant],
                        }}
                      />
                    </span>
                    <span className="edition-info">
                      <span className="edition-top">
                        <span className="edition-name">{item.name}</span>
                        <span className="edition-price tabular-nums whitespace-nowrap">
                          {item.price} TND
                        </span>
                      </span>
                      <span className="edition-meta">
                        {item.weight} · {item.batch}
                      </span>
                      <span className="edition-desc">{item.summary}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="drawer-controls">
              <div className="qty-row">
                <span className="field-label">Quantity</span>
                <div className="qty-stepper">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={14} strokeWidth={1.6} />
                  </button>
                  <span className="tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(12, q + 1))}
                  >
                    <Plus size={14} strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <label className="field-group">
                <span className="field-label">Email for dispatch note</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@domain.com"
                  className="field-input"
                  required
                />
              </label>

              <label className="field-group">
                <span className="field-label">Optional linen gift card</span>
                <input
                  type="text"
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="A short handwritten note..."
                  maxLength={120}
                  className="field-input"
                />
              </label>

              {error ? <p className="field-error">{error}</p> : null}
            </div>

            <div className="drawer-foot">
              <div className="drawer-total">
                <span>Total</span>
                <strong className="tabular-nums whitespace-nowrap">{total} TND</strong>
              </div>
              <button type="submit" className="btn-dark">
                Reserve Harvest
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
