import React, { useRef, useEffect, useState } from 'react';
import './ScratchCardsScene.css';

const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

export default function ScratchCard({
  card,
  isFocused,
  isInitiallyTransformed,
  onTransformComplete,
  onReturn,
}) {
  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const [isScratched, setIsScratched] = useState(isInitiallyTransformed);
  const [isSweeping, setIsSweeping] = useState(false);
  const [isMagic, setIsMagic] = useState(isInitiallyTransformed);
  const [normalFailed, setNormalFailed] = useState(false);
  const [magicFailed, setMagicFailed] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(450 / 620);

  const isLandscape = aspectRatio > 1.05;
  const canvasWidth = isLandscape ? 640 : 450;
  const canvasHeight = Math.round(canvasWidth / aspectRatio);

  useEffect(() => {
    if (isInitiallyTransformed) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Deep emerald midnight stardust layer
    ctx.fillStyle = '#042014';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 140; i++) {
      const r = Math.random();
      ctx.fillStyle = r > 0.6 ? '#6ee7b7' : r > 0.3 ? '#d4a853' : '#ffffff';
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const size = Math.random() * 1.6;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(209, 250, 229, 0.8)';
    ctx.font = '22px "Dancing Script", cursive';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch to reveal memory...', canvas.width / 2, canvas.height / 2);
  }, [isInitiallyTransformed, canvasWidth, canvasHeight]);

  const emitGlitter = (clientX, clientY) => {
    if (!cardRef.current) return;

    const particle = document.createElement('div');
    particle.className = 'glitter-particle';

    const offsetX = (Math.random() - 0.5) * 30;
    const offsetY = (Math.random() - 0.5) * 30;

    const rect = cardRef.current.getBoundingClientRect();
    const x = clientX - rect.left + offsetX;
    const y = clientY - rect.top + offsetY;

    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;

    const colors = ['#ffffff', '#6ee7b7', '#34d399', '#10b981', '#d4a853'];
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    particle.style.setProperty('--tx', `${(Math.random() - 0.5) * 60}px`);
    particle.style.setProperty('--ty', `${Math.random() * 100 + 50}px`);
    particle.style.setProperty('--rot', `${Math.random() * 360}deg`);

    cardRef.current.appendChild(particle);

    setTimeout(() => {
      if (particle && particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    }, 1000);
  };

  const handlePointerMove = (e) => {
    if (!isFocused || isScratched) return;
    if (e.buttons !== 1 && e.type !== 'touchmove' && e.type !== 'pointerdown') return;

    if (e.cancelable) {
      e.preventDefault();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();

    let clientX;
    let clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 55, 0, Math.PI * 2, false);
    ctx.fill();

    emitGlitter(clientX, clientY);
    if (Math.random() > 0.5) emitGlitter(clientX, clientY);

    checkScratchPercentage();
  };

  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentCount = 0;

    for (let i = 3; i < pixels.length; i += 4 * 8) {
      if (pixels[i] < 50) {
        transparentCount++;
      }
    }

    const totalPixels = pixels.length / (4 * 8);
    if (transparentCount / totalPixels > 0.85) {
      setIsScratched(true);
    }
  };

  const triggerMagicReveal = () => {
    if (isMagic || isSweeping || !isScratched) return;

    setIsSweeping(true);

    setTimeout(() => {
      setIsMagic(true);
      setTimeout(() => {
        setIsSweeping(false);
        onTransformComplete();
      }, 1500);
    }, 1500);
  };

  const tryNextExtension = (e, prefix, onFail) => {
    const attempt = Number(e.target.dataset.attempt || 0) + 1;
    if (attempt < EXTENSIONS.length) {
      e.target.dataset.attempt = String(attempt);
      e.target.src = `${prefix}.${EXTENSIONS[attempt]}`;
    } else {
      onFail();
    }
  };

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    if (naturalWidth && naturalHeight) {
      const clamped = Math.max(0.58, Math.min(1.8, naturalWidth / naturalHeight));
      setAspectRatio(clamped);
    }
  };

  return (
    <div
      className={`scratch-card-wrapper ${isScratched ? 'is-scratched' : ''} ${
        isMagic ? 'is-ghibli' : ''
      } ${isSweeping ? 'is-sweeping' : ''} ${isLandscape ? 'is-landscape' : ''}`}
      ref={cardRef}
      style={{ aspectRatio: `${aspectRatio}` }}
      onClick={triggerMagicReveal}
    >
      <div className="card-images">
        {normalFailed ? (
          <div className="photo-layer normal-photo scratch-img-fallback">
            <span>{card.label}</span>
          </div>
        ) : (
          <img
            src={card.normalSrc}
            alt={card.label}
            className="photo-layer normal-photo"
            onLoad={handleImageLoad}
            onError={(e) =>
              tryNextExtension(e, `/images/scratch/sec7pic${card.id}`, () =>
                setNormalFailed(true)
              )
            }
          />
        )}

        {magicFailed ? (
          <div className="photo-layer ghibli-photo scratch-magic-fallback">
            <span>✨ {card.label} ✨</span>
          </div>
        ) : (
          <img
            src={card.magicSrc}
            alt={`Magic ${card.id}`}
            className="photo-layer ghibli-photo"
            onLoad={handleImageLoad}
            onError={(e) =>
              tryNextExtension(e, `/images/scratch/sec7pic${card.id}Ghibli`, () =>
                setMagicFailed(true)
              )
            }
          />
        )}
      </div>

      {!isInitiallyTransformed && (
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="scratch-layer"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onTouchMove={handlePointerMove}
          style={{ touchAction: 'none' }}
        />
      )}

      {isScratched && !isMagic && !isSweeping && (
        <div className="tap-hint">Tap the photo to cast magic ✨</div>
      )}

      {isMagic && !isSweeping && (
        <div className="return-ui">
          <button
            className="return-orbit-btn"
            onClick={(e) => {
              e.stopPropagation();
              onReturn();
            }}
          >
            Return to Orbit
          </button>
        </div>
      )}
    </div>
  );
}
