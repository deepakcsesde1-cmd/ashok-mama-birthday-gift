import React, { useMemo } from 'react';
import './MomentsHub.css';
import { MOMENTS_HUB_CARDS, RECIPIENT } from '../../config/giftConfig';

function HubWatermarkIcon({ type }) {
  switch (type) {
    case 'star':
      return (
        <svg viewBox="0 0 100 100" className="hub-watermark-svg">
          <rect x="14" y="24" width="72" height="52" rx="8" fill="currentColor" opacity="0.55" />
          <path
            d="M50 36l4.6 9.8 10.8 1.5-7.8 7.6 1.8 10.7L50 60.5l-9.4 5.1 1.8-10.7-7.8-7.6 10.8-1.5z"
            fill="#031a0f"
          />
        </svg>
      );
    case 'fireworks':
      return (
        <svg viewBox="0 0 100 100" className="hub-watermark-svg">
          <g stroke="currentColor" strokeWidth="5" strokeLinecap="round">
            <line x1="50" y1="14" x2="50" y2="34" />
            <line x1="50" y1="66" x2="50" y2="86" />
            <line x1="14" y1="50" x2="34" y2="50" />
            <line x1="66" y1="50" x2="86" y2="50" />
            <line x1="25" y1="25" x2="38" y2="38" />
            <line x1="62" y1="62" x2="75" y2="75" />
            <line x1="75" y1="25" x2="62" y2="38" />
            <line x1="38" y1="62" x2="25" y2="75" />
          </g>
          <circle cx="50" cy="50" r="6" fill="currentColor" />
        </svg>
      );
    case 'gallery':
      return (
        <svg viewBox="0 0 100 100" className="hub-watermark-svg">
          <rect x="18" y="20" width="64" height="62" rx="6" fill="currentColor" opacity="0.45" />
          <rect x="26" y="28" width="48" height="36" rx="3" fill="#031a0f" opacity="0.55" />
          <circle cx="38" cy="40" r="5" fill="currentColor" />
          <path d="M28 62 L44 46 L55 56 L64 49 L72 62 Z" fill="currentColor" opacity="0.8" />
        </svg>
      );
    case 'cake':
      return (
        <svg viewBox="0 0 100 100" className="hub-watermark-svg">
          <rect x="31" y="18" width="5" height="16" rx="2" fill="currentColor" />
          <rect x="47.5" y="15" width="5" height="19" rx="2" fill="currentColor" />
          <rect x="64" y="18" width="5" height="16" rx="2" fill="currentColor" />
          <rect x="20" y="34" width="60" height="22" rx="6" fill="currentColor" opacity="0.7" />
          <rect x="14" y="54" width="72" height="28" rx="7" fill="currentColor" opacity="0.5" />
        </svg>
      );
    case 'puzzle':
      return (
        <svg viewBox="0 0 100 100" className="hub-watermark-svg">
          <path
            d="M52 16 Q56 42 82 46 Q56 50 52 76 Q48 50 22 46 Q48 42 52 16 Z"
            fill="currentColor"
          />
          <path
            d="M24 58 Q26 70 38 72 Q26 74 24 86 Q22 74 10 72 Q22 70 24 58 Z"
            fill="currentColor"
            opacity="0.75"
          />
        </svg>
      );
    case 'scratch':
    default:
      return (
        <svg viewBox="0 0 100 100" className="hub-watermark-svg">
          <circle cx="50" cy="50" r="30" fill="currentColor" opacity="0.45" />
          <path
            d="M50 28 L55 45 L72 50 L55 55 L50 72 L45 55 L28 50 L45 45 Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

export default function MomentsHub({ onSelectScene }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }).map((_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: `${Math.random() * 2 + 1}px`,
        delay: `${Math.random() * 4}s`,
      })),
    []
  );

  return (
    <div className="hub-container">
      <div className="hub-stars">
        {stars.map((s) => (
          <span
            key={s.id}
            className="hub-star"
            style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </div>

      <div className="hub-inner">
        <header className="hub-header">
          <h1>{RECIPIENT.shortName}&apos;s Moments</h1>
          <p>A COLLECTION OF OUR MOMENTS, TO REVISIT ANYTIME 💚</p>
        </header>

        <div className="hub-grid">
          {MOMENTS_HUB_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              className="hub-card"
              onClick={() => onSelectScene(card.id)}
            >
              <div className="hub-card-watermark" aria-hidden="true">
                <span className="hub-watermark-emoji">{card.emoji}</span>
              </div>

              <div className="hub-card-footer">
                <span className="hub-card-tag">{card.tag}</span>
                <span className="hub-card-title">{card.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
