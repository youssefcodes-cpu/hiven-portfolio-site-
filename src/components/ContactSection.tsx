import { useState, type FormEvent } from 'react';
import { Check, ArrowUpRight } from 'lucide-react';
import { STOCKISTS } from '../hiven/content';

interface ContactSectionProps {
  onOpenShop: () => void;
  onGoHome: () => void;
}

export function ContactSection({ onOpenShop, onGoHome }: ContactSectionProps) {
  const [activeCity, setActiveCity] = useState(STOCKISTS[0].city);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Private Reserve');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const selectedStockist = STOCKISTS.find((s) => s.city === activeCity) ?? STOCKISTS[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Please include a brief note.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="panel-shell contact-shell">
      <div className="contact-grid">
        <div className="contact-info">
          <p className="eyebrow eyebrow-light">CONCIERGE & STOCKISTS</p>
          <h2 className="panel-heading panel-heading-light">Write to the apiary.</h2>
          <p className="contact-lead">
            For private cellar allocations, restaurant pairings, or tasting appointments at our
            Zurich table.
          </p>

          <div className="stockist-block">
            <div className="stockist-tabs" role="tablist" aria-label="Stockist cities">
              {STOCKISTS.map((s) => (
                <button
                  key={s.city}
                  type="button"
                  role="tab"
                  aria-selected={s.city === activeCity}
                  className={`stockist-tab ${s.city === activeCity ? 'active' : ''}`}
                  onClick={() => setActiveCity(s.city)}
                >
                  {s.city}
                </button>
              ))}
            </div>
            <div className="stockist-detail">
              <strong>{selectedStockist.place}</strong>
              <span>{selectedStockist.hours}</span>
            </div>
          </div>

          <div className="contact-direct">
            <span>concierge@hivenhoney.com</span>
            <span aria-hidden="true">·</span>
            <span>+41 44 580 24 19</span>
          </div>

          <div className="panel-actions">
            <button type="button" className="btn-light-pill" onClick={onOpenShop}>
              Acquire Harvest
            </button>
            <button type="button" className="btn-link-light" onClick={onGoHome}>
              Return to Lake <ArrowUpRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="contact-form-wrap">
          {sent ? (
            <div className="contact-sent">
              <div className="sent-mark">
                <Check size={18} strokeWidth={1.5} />
              </div>
              <h3>Note Received</h3>
              <p>
                Thank you, {name}. Our Zurich desk replies to {topic.toLowerCase()} notes within
                one harvest day.
              </p>
              <button
                type="button"
                className="btn-light-pill"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-row-2">
                <label className="field-group-dark">
                  <span>Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </label>
                <label className="field-group-dark">
                  <span>Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                  />
                </label>
              </div>

              <label className="field-group-dark">
                <span>Inquiry</span>
                <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="Private Reserve">Private Reserve Order</option>
                  <option value="Stockist">Stockist & Hospitality</option>
                  <option value="Apiary Visit">Zurich Tasting Room</option>
                  <option value="Press">Press & Editorial</option>
                </select>
              </label>

              <label className="field-group-dark">
                <span>Message</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your inquiry or preferred harvest batch..."
                />
              </label>

              {error ? <p className="field-error-light">{error}</p> : null}

              <button type="submit" className="btn-light-pill contact-submit">
                Send Note
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
