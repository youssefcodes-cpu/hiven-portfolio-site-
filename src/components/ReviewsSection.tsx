import { useEffect, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import {
  INITIAL_REVIEWS,
  type ReviewCategory,
  type ReviewEntry,
} from '../hiven/content';

const STORAGE_KEY = 'hiven_reviews_v1';
const CATEGORIES: ReviewCategory[] = ['All', 'Morning', 'Throat', 'Culinary'];

export function ReviewsSection() {
  const [reviews, setReviews] = useState<ReviewEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ReviewEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return INITIAL_REVIEWS;
  });

  const [category, setCategory] = useState<ReviewCategory>('All');
  const [page, setPage] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer fields
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [noteCategory, setNoteCategory] = useState<Exclude<ReviewCategory, 'All'>>('Morning');
  const [quote, setQuote] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // ignore storage failure
    }
  }, [reviews]);

  const filtered =
    category === 'All' ? reviews : reviews.filter((r) => r.category === category);

  const safeIdx = filtered.length > 0 ? page % filtered.length : 0;
  const desktopSlice = filtered.slice(
    Math.floor(safeIdx / 3) * 3,
    Math.floor(safeIdx / 3) * 3 + 3,
  );
  const spotlight = filtered[safeIdx] ?? filtered[0];

  const handleCategory = (next: ReviewCategory) => {
    setCategory(next);
    setPage(0);
  };

  const handleStep = (dir: number) => {
    if (filtered.length === 0) return;
    setPage((prev) => (prev + dir + filtered.length) % filtered.length);
  };

  const handleDelete = (id: string) => {
    setReviews((prev) => prev.filter((review) => review.id !== id));
    setPage(0);
  };

  const handleDesktopPage = (dir: number) => {
    if (filtered.length <= 3) return;
    const totalPages = Math.ceil(filtered.length / 3);
    const currentGroup = Math.floor(safeIdx / 3);
    const nextGroup = (currentGroup + dir + totalPages) % totalPages;
    setPage(nextGroup * 3);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !city.trim() || quote.trim().length < 12) {
      setFormError('Please enter your name, city, and a short reflection (12+ characters).');
      return;
    }
    const nextEntry: ReviewEntry = {
      id: `user-${Date.now()}`,
      author: author.trim(),
      city: city.trim(),
      category: noteCategory,
      batch: 'Batch #042',
      quote: quote.trim(),
    };
    setReviews((prev) => [nextEntry, ...prev]);
    setCategory('All');
    setPage(0);
    setAuthor('');
    setCity('');
    setQuote('');
    setFormError('');
    setComposerOpen(false);
  };

  return (
    <div className="panel-shell reviews-shell">
      <div className="reviews-inner">
        <div className="reviews-header">
          <div>
            <p className="eyebrow">NOTES FROM THE TABLE</p>
            <h2 className="panel-heading">Quiet rituals, kept close.</h2>
          </div>

          <div className="reviews-toolbar">
            <div className="filter-group" role="tablist" aria-label="Filter reviews by ritual">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  className={`filter-tab ${category === cat ? 'active' : ''}`}
                  onClick={() => handleCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn-ghost-dark btn-sm"
              onClick={() => setComposerOpen((v) => !v)}
            >
              {composerOpen ? (
                <>
                  <X size={14} strokeWidth={1.6} /> Close
                </>
              ) : (
                <>
                  <Plus size={14} strokeWidth={1.6} /> Leave a Note
                </>
              )}
            </button>
          </div>
        </div>

        {composerOpen ? (
          <form className="review-composer" onSubmit={handleSubmit} noValidate>
            <div className="composer-grid">
              <label className="field-group">
                <span className="field-label">Your Name</span>
                <input
                  type="text"
                  className="field-input"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Elena Rostova"
                />
              </label>
              <label className="field-group">
                <span className="field-label">City</span>
                <input
                  type="text"
                  className="field-input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Vienna"
                />
              </label>
              <label className="field-group">
                <span className="field-label">Ritual</span>
                <select
                  className="field-input"
                  value={noteCategory}
                  onChange={(e) =>
                    setNoteCategory(e.target.value as Exclude<ReviewCategory, 'All'>)
                  }
                >
                  <option value="Morning">Morning</option>
                  <option value="Throat">Throat</option>
                  <option value="Culinary">Culinary</option>
                </select>
              </label>
            </div>
            <label className="field-group">
              <span className="field-label">Your Reflection</span>
              <textarea
                rows={2}
                className="field-input field-textarea"
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="How do you take your spoonful of raw honey?"
              />
            </label>
            {formError ? <p className="field-error">{formError}</p> : null}
            <div className="composer-actions">
              <button type="submit" className="btn-dark">
                Publish Note
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Desktop 3-column editorial grid */}
            <div className="reviews-grid-desktop">
              {desktopSlice.map((item) => (
                <article key={item.id} className="review-col">
                  <div className="review-meta">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.batch}</span>
                    {item.id.startsWith('user-') ? (
                      <button
                        type="button"
                        className="review-delete"
                        aria-label={`Delete ${item.author}'s review`}
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 size={13} strokeWidth={1.6} />
                        <span>Delete</span>
                      </button>
                    ) : null}
                  </div>
                  <blockquote className="review-quote">“{item.quote}”</blockquote>
                  <div className="review-author">
                    <strong>{item.author}</strong>
                    <span>{item.city}</span>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length > 3 ? (
              <div className="reviews-pager-desktop">
                <button
                  type="button"
                  className="pager-btn"
                  onClick={() => handleDesktopPage(-1)}
                  aria-label="Previous reviews"
                >
                  <ChevronLeft size={16} strokeWidth={1.5} />
                </button>
                <span className="tabular-nums pager-count">
                  {Math.floor(safeIdx / 3) + 1} / {Math.ceil(filtered.length / 3)}
                </span>
                <button
                  type="button"
                  className="pager-btn"
                  onClick={() => handleDesktopPage(1)}
                  aria-label="Next reviews"
                >
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            ) : null}

            {/* Mobile / compact single-card spotlight */}
            {spotlight ? (
              <div className="reviews-spotlight">
                <article className="review-col">
                  <div className="review-meta">
                    <span>{spotlight.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{spotlight.batch}</span>
                    {spotlight.id.startsWith('user-') ? (
                      <button
                        type="button"
                        className="review-delete"
                        aria-label={`Delete ${spotlight.author}'s review`}
                        onClick={() => handleDelete(spotlight.id)}
                      >
                        <Trash2 size={13} strokeWidth={1.6} />
                        <span>Delete</span>
                      </button>
                    ) : null}
                  </div>
                  <blockquote className="review-quote">“{spotlight.quote}”</blockquote>
                  <div className="review-author">
                    <strong>{spotlight.author}</strong>
                    <span>{spotlight.city}</span>
                  </div>
                </article>
                <div className="reviews-pager-mobile">
                  <button
                    type="button"
                    className="pager-btn"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous review"
                  >
                    <ChevronLeft size={16} strokeWidth={1.5} />
                  </button>
                  <span className="tabular-nums pager-count">
                    {String(safeIdx + 1).padStart(2, '0')} /{' '}
                    {String(filtered.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="pager-btn"
                    onClick={() => handleStep(1)}
                    aria-label="Next review"
                  >
                    <ChevronRight size={16} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
