import React, { useState, useEffect, useRef } from 'react';
import './GalleryScene.css';
import { GALLERY_PHOTOS } from '../../config/giftConfig';
import { trackEvent } from '../../utils/analytics';

const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

export default function GalleryScene({ onNext }) {
  const [activePhoto, setActivePhoto] = useState(null);
  const [showNext, setShowNext] = useState(false);
  const [photoRatios, setPhotoRatios] = useState({});
  const wrapperRef = useRef(null);
  const targetScrollRef = useRef(0);
  const isAnimatingScrollRef = useRef(false);

  const handlePhotoClick = (id) => {
    if (activePhoto === id) return;
    trackEvent('GalleryScene', 'photo_click', {
      photoId: id,
      caption: GALLERY_PHOTOS.find((p) => p.id === id)?.caption,
    });
    setActivePhoto(id);
  };

  const closeActive = () => {
    setActivePhoto(null);
  };

  // Keyboard Navigation: Left/Right to switch photos, Escape to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activePhoto) return;
      const currentIndex = GALLERY_PHOTOS.findIndex((p) => p.id === activePhoto);

      if (e.key === 'ArrowRight') {
        const nextIndex = (currentIndex + 1) % GALLERY_PHOTOS.length;
        setActivePhoto(GALLERY_PHOTOS[nextIndex].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIndex = (currentIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
        setActivePhoto(GALLERY_PHOTOS[prevIndex].id);
      } else if (e.key === 'Escape') {
        closeActive();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhoto]);

  // Show Next button after 20 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowNext(true), 20000);
    return () => clearTimeout(timer);
  }, []);

  // Butter-smooth RAF momentum horizontal scroll on mouse wheel
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    let rafId = null;

    const animateScroll = () => {
      const diff = targetScrollRef.current - el.scrollLeft;
      if (Math.abs(diff) < 0.5) {
        el.scrollLeft = targetScrollRef.current;
        isAnimatingScrollRef.current = false;
        rafId = null;
        return;
      }
      el.scrollLeft += diff * 0.14;
      rafId = requestAnimationFrame(animateScroll);
    };

    const handleWheel = (e) => {
      if (activePhoto !== null) return;
      const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
      if (delta === 0) return;

      e.preventDefault();
      if (!isAnimatingScrollRef.current) {
        targetScrollRef.current = el.scrollLeft;
      }

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      targetScrollRef.current = Math.max(
        0,
        Math.min(maxScroll, targetScrollRef.current + delta * 1.25)
      );

      if (!isAnimatingScrollRef.current) {
        isAnimatingScrollRef.current = true;
        rafId = requestAnimationFrame(animateScroll);
      }
    };

    const handleNativeScroll = () => {
      if (!isAnimatingScrollRef.current) {
        targetScrollRef.current = el.scrollLeft;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('scroll', handleNativeScroll, { passive: true });

    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('scroll', handleNativeScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activePhoto]);

  const handleImageLoad = (e, id) => {
    const { naturalWidth, naturalHeight } = e.target;
    if (naturalWidth && naturalHeight) {
      const rawRatio = naturalWidth / naturalHeight;
      const clampedRatio = Math.max(0.62, Math.min(1.75, rawRatio));
      setPhotoRatios((prev) => ({
        ...prev,
        [id]: { ratio: clampedRatio, isLandscape: rawRatio > 1.05 },
      }));
    }
  };

  const handleImageError = (e, id) => {
    const attempt = Number(e.target.dataset.attempt || 0) + 1;
    if (attempt < EXTENSIONS.length) {
      e.target.dataset.attempt = String(attempt);
      e.target.src = `/images/gallery/pic${id}.${EXTENSIONS[attempt]}`;
    } else {
      e.target.style.display = 'none';
      const fallback = e.target.parentElement.querySelector('.s2-img-fallback');
      if (fallback) fallback.style.display = 'flex';
    }
  };

  const trackWidth = GALLERY_PHOTOS.length * 240 + 220;

  return (
    <div className="s2-wrapper" ref={wrapperRef}>
      <audio autoPlay loop src="/audio/bg-music-2.mp3" style={{ display: 'none' }} />

      {/* Lightweight Emerald Night Sky Background */}
      <div className="s2-sky" />

      {/* Top Anchor Branch/Beam spanning all 25 photos */}
      <div className="s2-top-anchor" style={{ width: `${trackWidth}px` }}>
        <div className="s2-glowing-line" />
      </div>

      {/* The Horizontal Hanging Gallery Container */}
      <div className="s2-gallery-container" style={{ width: `${trackWidth}px` }}>
        {GALLERY_PHOTOS.map((photo, index) => {
          const isActive = activePhoto === photo.id;
          const isBlurred = activePhoto !== null && !isActive;
          const posX = 160 + index * 240;

          return (
            <div
              key={photo.id}
              className={`s2-photo-system ${isActive ? 'is-active' : ''} ${isBlurred ? 'is-blurred' : ''
                }`}
              style={{
                left: `${posX}px`,
                animationDelay: `-${photo.rotSpeed * 0.7}s`,
                '--sway-dur': `${photo.rotSpeed}s`,
                '--string-len': `${photo.stringLength}px`,
              }}
            >
              {/* The SVG String */}
              <svg
                className={`s2-string ${isActive ? 'string-snapped' : ''}`}
                viewBox={`0 0 100 ${photo.stringLength}`}
                preserveAspectRatio="none"
              >
                <path
                  d={
                    photo.isCurly
                      ? `M 50 0 C -10 ${photo.stringLength * 0.3}, 110 ${photo.stringLength * 0.7
                      }, 50 ${photo.stringLength}`
                      : `M 50 0 C 50 ${photo.stringLength / 3}, 50 ${(photo.stringLength * 2) / 3
                      }, 50 ${photo.stringLength}`
                  }
                  stroke="rgba(110, 231, 183, 0.75)"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>

              {/* The Polaroid Card */}
              <div
                className={`s2-polaroid ${photoRatios[photo.id]?.isLandscape ? 'is-landscape' : ''}`}
                onClick={() => handlePhotoClick(photo.id)}
                style={{ top: `${photo.stringLength}px` }}
              >
                <div className="s2-pin" />

                <div
                  className="s2-photo-img-box"
                  style={
                    photoRatios[photo.id]?.ratio
                      ? { aspectRatio: `${photoRatios[photo.id].ratio}` }
                      : undefined
                  }
                >
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className="s2-img"
                    decoding="async"
                    onLoad={(e) => handleImageLoad(e, photo.id)}
                    onError={(e) => handleImageError(e, photo.id)}
                  />
                  <div className="s2-img-fallback" style={{ display: 'none' }}>
                    <span>Photo #{photo.id}</span>
                  </div>
                </div>

                <p className="s2-caption">{photo.caption}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Backdrop overlay for focus mode */}
      <div className={`s2-backdrop ${activePhoto ? 'active' : ''}`} onClick={closeActive} />

      {/* Blinking Scroll Helper at Bottom Center */}
      {!activePhoto && (
        <div className="s2-scroll-helper">
          <span>Scroll the mouse to explore memories →</span>
        </div>
      )}

      {/* Next Button (appears after 20s) */}
      <div className={`s2-next-btn-container ${showNext && !activePhoto ? 'show' : ''}`}>
        <button className="s2-next-btn" onClick={onNext}>
          Continue ✨
        </button>
      </div>
    </div>
  );
}
