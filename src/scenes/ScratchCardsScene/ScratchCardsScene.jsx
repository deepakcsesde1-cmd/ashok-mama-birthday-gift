import React, { useState, useMemo, useEffect } from 'react';
import './ScratchCardsScene.css';
import ScratchCard from './ScratchCard';
import { SCRATCH_CARDS } from '../../config/giftConfig';
import { trackEvent } from '../../utils/analytics';

const EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'];

export default function ScratchCardsScene({ onNext }) {
  const [focusedId, setFocusedId] = useState(null);
  const [transformedIds, setTransformedIds] = useState([]);
  const [isSectionComplete, setIsSectionComplete] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [failedThumbIds, setFailedThumbIds] = useState([]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const stars = useMemo(
    () =>
      Array.from({ length: 150 }).map((_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: `${Math.random() * 2 + 1}px`,
        delay: `${Math.random() * 5}s`,
        duration: `${Math.random() * 3 + 2}s`,
      })),
    []
  );

  const handleCardClick = (id) => {
    if (focusedId === id) return;
    setFocusedId(id);
  };

  const closeFocus = () => {
    setFocusedId(null);
    if (transformedIds.length === SCRATCH_CARDS.length && !isSectionComplete) {
      setTimeout(() => setIsSectionComplete(true), 1600);
    }
  };

  const handleTransformComplete = (id) => {
    if (!transformedIds.includes(id)) {
      trackEvent('ScratchCardsScene', 'scratch_reveal', {
        cardId: id,
        revealOrder: transformedIds.length + 1,
      });
      setTransformedIds((prev) => [...prev, id]);
    }
  };

  const handleThumbError = (e, id) => {
    const attempt = Number(e.target.dataset.attempt || 0) + 1;
    if (attempt < EXTENSIONS.length) {
      e.target.dataset.attempt = String(attempt);
      e.target.src = `/images/scratch/sec7pic${id}Ghibli.${EXTENSIONS[attempt]}`;
    } else {
      setFailedThumbIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const focusedCard = SCRATCH_CARDS.find((c) => c.id === focusedId);

  return (
    <div className={`section7-container ${isSectionComplete ? 'section-complete' : ''}`}>
      <audio src="/audio/bg-music-4.webm" autoPlay loop />

      {/* Drifting Emerald Galaxy Nebulas */}
      <div className="s7-nebula s7-nebula-1" />
      <div className="s7-nebula s7-nebula-2" />
      <div className="s7-nebula s7-nebula-3" />
      <div className="s7-nebula s7-nebula-4" />

      {/* Dynamic Starfield */}
      <div className="s7-starfield-container">
        {stars.map((star) => (
          <div
            key={star.id}
            className="s7-star"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      <div className="section7-vignette" />

      <div className={`s7-header ${focusedId !== null ? 'fade-out' : ''}`}>
        <h1>Golden Memories</h1>
        <p>Choose a star, uncover the memory, and tap to reveal the magic.</p>
      </div>

      {isMobile ? (
        <div
          className="s7-mobile-carousel"
          style={{ display: focusedId !== null ? 'none' : 'flex' }}
        >
          {SCRATCH_CARDS.map((card) => {
            const isTransformed = transformedIds.includes(card.id);
            const thumbFailed = failedThumbIds.includes(card.id);
            return (
              <div
                key={`mobile-${card.id}`}
                className={`s7-mobile-card ${isTransformed ? 'transformed' : ''}`}
                onClick={() => handleCardClick(card.id)}
              >
                <div className="mini-card-visual">
                  {isTransformed ? (
                    thumbFailed ? (
                      <div className="mini-revealed-fallback">✨ #{card.id}</div>
                    ) : (
                      <img
                        src={card.magicSrc}
                        alt={card.label}
                        className="mini-ghibli-layer"
                        style={{ objectFit: 'cover' }}
                        onError={(e) => handleThumbError(e, card.id)}
                      />
                    )
                  ) : (
                    <div className="mini-scratch-layer">
                      <span>Scratch #{card.id}</span>
                    </div>
                  )}
                  <div className="mini-border-glow" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="s7-perspective-scene">
          <div className={`s7-orbit-ring ${focusedId !== null ? 'paused' : 'spinning'}`}>
            <div className="s7-orbit-center-star">
              <div className="moon-sphere" />
            </div>

            {SCRATCH_CARDS.map((card, index) => {
              const rotateZAngle = (index / SCRATCH_CARDS.length) * 360;
              const isTransformed = transformedIds.includes(card.id);
              const isHidden = focusedId === card.id;
              const thumbFailed = failedThumbIds.includes(card.id);

              return (
                <div
                  key={`orbit-${card.id}`}
                  className="s7-orbit-pivot"
                  style={{ '--angle': `${rotateZAngle}deg` }}
                >
                  <div className="s7-orbit-item-container">
                    <div
                      className={`s7-card-counter-rotator ${isHidden ? 'hidden' : ''} ${
                        isTransformed ? 'transformed' : ''
                      }`}
                      onClick={() => handleCardClick(card.id)}
                    >
                      <div className="mini-card-visual">
                        {isTransformed ? (
                          thumbFailed ? (
                            <div className="mini-revealed-fallback">✨ #{card.id}</div>
                          ) : (
                            <img
                              src={card.magicSrc}
                              alt={card.label}
                              className="mini-ghibli-layer"
                              style={{ objectFit: 'cover' }}
                              onError={(e) => handleThumbError(e, card.id)}
                            />
                          )
                        ) : (
                          <div className="mini-scratch-layer">
                            <span>Scratch #{card.id}</span>
                          </div>
                        )}
                        <div className="mini-border-glow" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className={`s7-focus-layer ${focusedId !== null ? 'active' : ''}`}>
        {focusedCard && (
          <div className="s7-focused-safe-zone">
            <ScratchCard
              key={focusedCard.id}
              card={focusedCard}
              isFocused={true}
              isInitiallyTransformed={transformedIds.includes(focusedCard.id)}
              onTransformComplete={() => handleTransformComplete(focusedCard.id)}
              onReturn={closeFocus}
            />
          </div>
        )}
      </div>

      {/* Grand Finale Overlay -> Opens the Moments Gallery Hub */}
      <div className={`s7-finale-overlay ${isSectionComplete ? 'show' : ''}`}>
        <div className="s7-finale-content">
          <h2>Did you like these?</h2>
          <p>Every memory with you rests safely among the stars.</p>
          <button className="next-section-btn s7-next" onClick={onNext}>
            Open Memories Gallery ✨
          </button>
        </div>
      </div>
    </div>
  );
}
