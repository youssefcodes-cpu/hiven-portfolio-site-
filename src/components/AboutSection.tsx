import { useState, type MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { QUADRANT_POS } from '../hiven/constants';
import { CRAFT_CHAPTERS } from '../hiven/content';

interface AboutSectionProps {
  onOpenShop: () => void;
  onGoReviews: () => void;
}

export function AboutSection({ onOpenShop, onGoReviews }: AboutSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const chapter = CRAFT_CHAPTERS[activeIdx];

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 10, y: ny * 10 });
  };

  return (
    <div className="panel-shell about-shell" onMouseMove={handleMove} onMouseLeave={() => setTilt({ x: 0, y: 0 })}>
      <div className="about-grid">
        <div className="about-visual">
          <div
            className="about-orb-wrap"
            style={{
              transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
            }}
          >
            <div className="about-orb-main">
              <i
                style={{
                  backgroundImage: `url("${chapter.sheet}")`,
                  backgroundPosition: QUADRANT_POS[chapter.quadrant],
                }}
              />
            </div>
            <div className="about-orb-caption">
              <span className="tabular-nums">{chapter.index}</span>
              <span>{chapter.metricLabel}</span>
              <strong>{chapter.metricValue}</strong>
            </div>
          </div>

          <div className="about-facts">
            <div>
              <span>Extraction</span>
              <strong>Below 36°C</strong>
            </div>
            <div>
              <span>Filtration</span>
              <strong>Single Linen Sieve</strong>
            </div>
            <div>
              <span>Provenance</span>
              <strong>900 m Alpine Meadows</strong>
            </div>
          </div>
        </div>

        <div className="about-copy">
          <p className="eyebrow">OUR CRAFT & ORIGIN</p>
          <h2 className="panel-heading">Unfiltered stillness, jarred at hive warmth.</h2>

          <div className="chapter-tabs" role="tablist" aria-label="Craft chapters">
            {CRAFT_CHAPTERS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`chapter-tab ${idx === activeIdx ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="tabular-nums">{item.index}.</span> {item.title}
              </button>
            ))}
          </div>

          <div className="chapter-body" role="tabpanel">
            <p className="chapter-lead">{chapter.lead}</p>
            <p className="chapter-detail">{chapter.detail}</p>
          </div>

          <div className="panel-actions">
            <button type="button" className="btn-dark" onClick={onOpenShop}>
              Acquire the Harvest
            </button>
            <button type="button" className="btn-link-dark" onClick={onGoReviews}>
              Read Morning Rituals <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
