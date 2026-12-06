import React, { useEffect, useMemo, useRef, useState } from 'react';
import './FireworksScene.css';
import { RECIPIENT } from '../../config/giftConfig';
import { trackEvent } from '../../utils/analytics';

class Particle {
  constructor(x, y, color, speed = 1, sizeMultiplier = 1) {
    const angle = Math.random() * Math.PI * 2;
    const spd = (Math.random() * 1.6 + 0.45) * speed;
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * spd;
    this.vy = Math.sin(angle) * spd;
    this.color = color;
    this.alpha = 1;
    this.decay = 0.004 + Math.random() * 0.005;
    this.size = (Math.random() * 2.4 + 0.8) * sizeMultiplier;
  }

  update() {
    this.vx *= 0.96;
    this.vy *= 0.96;
    this.vy += 0.01;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class Rocket {
  constructor(targetX, targetY, color, isHuge = false) {
    this.x = Math.random() * window.innerWidth;
    this.y = window.innerHeight + 10;
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // Reduced slower rocket ascent speed
    const spd = isHuge ? 4.2 : 2.6 + Math.random() * 0.9;
    this.vx = (dx / dist) * spd;
    this.vy = (dy / dist) * spd;
    this.tx = targetX;
    this.ty = targetY;
    this.color = color;
    this.trail = [];
    this.dead = false;
    this.explodeCb = null;
    this.isHuge = isHuge;
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > (this.isHuge ? 10 : 6)) this.trail.shift();
    this.x += this.vx;
    this.y += this.vy;
    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    if (dx * this.vx + dy * this.vy <= 0) {
      this.dead = true;
      this.explodeCb?.(this.x, this.y);
    }
  }

  draw(ctx) {
    ctx.beginPath();
    if (this.trail.length > 1) {
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      this.trail.forEach((p) => ctx.lineTo(p.x, p.y));
    }
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.isHuge ? 3.5 : 2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

// Vibrant multi-color crackers palette
const PALETTE = [
  '#ff3b30', // Red
  '#ff9500', // Orange
  '#ffcc00', // Yellow
  '#4cd964', // Green
  '#5ac8fa', // Cyan
  '#007aff', // Blue
  '#8b5cf6', // Purple
  '#ff2d55', // Pink
  '#00ffcc', // Aqua
  '#ff00ff', // Magenta
  '#d4a853', // Gold
  '#ffffff', // White Spark
];

export default function FireworksScene({ onProceed }) {
  const canvasRef = useRef(null);
  const particleRef = useRef([]);
  const rocketRef = useRef([]);
  const crackersEnabledRef = useRef(false);
  const audioPoolRef = useRef([]);
  const audioIndexRef = useRef(0);

  const [showHappy, setShowHappy] = useState(false);
  const [showBirthday, setShowBirthday] = useState(false);
  const [showAshok, setShowAshok] = useState(false);
  const [fadeAshok, setFadeAshok] = useState(false);
  const [showTamilName, setShowTamilName] = useState(false);
  const [showNextBtn, setShowNextBtn] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [useBalloonFallback, setUseBalloonFallback] = useState(false);

  const balloons = useMemo(
    () =>
      Array.from({ length: 20 }).map((_, i) => ({
        id: i,
        left: `${-5 + Math.random() * 105}%`,
        delay: `${Math.random() * 10}s`,
        duration: `${12 + Math.random() * 14}s`,
        scale: 0.55 + Math.random() * 1.15,
        rotation: `${-18 + Math.random() * 36}deg`,
        hue: `${Math.floor(Math.random() * 360)}deg`,
      })),
    []
  );

  // Preload firework audio pool so explosion and sound stay tightly synced
  useEffect(() => {
    const pool = Array.from({ length: 8 }, () => {
      const audio = new Audio('/audio/firework.mp3');
      audio.preload = 'auto';
      return audio;
    });
    audioPoolRef.current = pool;

    return () => {
      pool.forEach((a) => {
        a.pause();
        a.src = '';
      });
    };
  }, []);

  const playFireworkSound = (isHuge) => {
    const pool = audioPoolRef.current;
    if (!pool.length) return;
    try {
      const audio = pool[audioIndexRef.current % pool.length];
      audioIndexRef.current += 1;
      audio.currentTime = 0;
      audio.volume = isHuge ? 0.25 : 0.1 + Math.random() * 0.12;
      audio.playbackRate = isHuge ? 0.78 : 0.92 + Math.random() * 0.25;
      audio.play().catch(() => { });
    } catch {
      // ignore audio playback restrictions
    }
  };

  const makeExplosion = (x, y, count = 55, speed = 1, sizeMultiplier = 1) => {
    playFireworkSound(sizeMultiplier > 1.5);
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const secondColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];

    for (let i = 0; i < count; i++) {
      const chosen = i % 3 === 0 ? secondColor : color;
      particleRef.current.push(new Particle(x, y, chosen, speed, sizeMultiplier));
    }

    if (sizeMultiplier > 1.5) {
      for (let i = 0; i < count / 2; i++) {
        particleRef.current.push(
          new Particle(x, y, '#d4a853', speed * 1.1, sizeMultiplier * 0.8)
        );
      }
    }
  };

  useEffect(() => {
    trackEvent('FireworksScene', 'watch_fireworks');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let raf;
    const sz = { w: 0, h: 0 };
    const resize = () => {
      sz.w = canvas.width = window.innerWidth;
      sz.h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    canvas._launchTargeted = (tx, ty, count, speed, sizeMult, cb) => {
      const r = new Rocket(
        tx,
        ty,
        PALETTE[Math.floor(Math.random() * PALETTE.length)],
        sizeMult > 1.5
      );
      r.explodeCb = (x, y) => {
        makeExplosion(x, y, count, speed, sizeMult);
        cb?.();
      };
      rocketRef.current.push(r);
    };

    let bgCounter = 0;
    const loop = () => {
      // Pure black sky background with clean fade trail
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect(0, 0, sz.w, sz.h);

      // Crackers only blast AFTER "Happy" is revealed
      if (crackersEnabledRef.current) {
        bgCounter++;
        const freq = 140;
        const maxRockets = 4;

        if (bgCounter % freq === 1 && rocketRef.current.length < maxRockets) {
          const tx = sz.w * (0.12 + Math.random() * 0.76);
          const ty = sz.h * (0.12 + Math.random() * 0.38);
          const r = new Rocket(tx, ty, PALETTE[Math.floor(Math.random() * PALETTE.length)]);
          r.explodeCb = (x, y) => makeExplosion(x, y, 55, 0.95, 1);
          rocketRef.current.push(r);
        }
      }

      for (let i = rocketRef.current.length - 1; i >= 0; i--) {
        rocketRef.current[i].update();
        rocketRef.current[i].draw(ctx);
        if (rocketRef.current[i].dead) rocketRef.current.splice(i, 1);
      }

      for (let i = particleRef.current.length - 1; i >= 0; i--) {
        particleRef.current[i].update();
        particleRef.current[i].draw(ctx);
        if (particleRef.current[i].alpha <= 0) particleRef.current.splice(i, 1);
      }

      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const timers = [];
    const T = (fn, ms) => {
      const t = setTimeout(fn, ms);
      timers.push(t);
      return t;
    };

    // 1. "Happy" reveals at 3.5s -> crackers start blasting only from this moment
    T(() => {
      setShowHappy(true);
      crackersEnabledRef.current = true;
      canvas?._launchTargeted(window.innerWidth * 0.5, window.innerHeight * 0.28, 70, 1.1, 1.1);
    }, 3500);

    // 2. "Birthday" reveals at 5.5s
    T(() => setShowBirthday(true), 5500);

    // 3. "Ashok Kumar" reveals at 7.5s (stays visible for 4 seconds until 11.5s)
    T(() => setShowAshok(true), 7500);

    // Framing side bursts while Ashok Kumar is on screen
    T(() => {
      canvas?._launchTargeted(window.innerWidth * 0.18, window.innerHeight * 0.32, 130, 1.5, 1.8);
      canvas?._launchTargeted(window.innerWidth * 0.82, window.innerHeight * 0.32, 130, 1.5, 1.8);
    }, 9500);

    // 4. "Ashok Kumar" fades out at 11.5s (4 seconds on screen)
    T(() => setFadeAshok(true), 11500);

    // 5. "My Dear Uncle" reveals at 12.5s
    T(() => {
      const tx = window.innerWidth * 0.5;
      const ty = window.innerHeight * 0.68;
      canvas?._launchTargeted(tx, ty, 75, 1.0, 1, () => {
        setShowTamilName(true);
      });
    }, 12500);

    // 6. Pre-climax & climax blasts
    T(() => {
      canvas?._launchTargeted(window.innerWidth * 0.3, window.innerHeight * 0.42, 120, 1.6, 1.8);
      canvas?._launchTargeted(window.innerWidth * 0.7, window.innerHeight * 0.42, 120, 1.6, 1.8);
    }, 15000);

    T(() => {
      const tx = window.innerWidth * 0.5;
      const ty = window.innerHeight * 0.38;
      canvas?._launchTargeted(tx, ty, 220, 2.0, 2.4);
    }, 17000);

    // 7. Small Next button appears at the end
    T(() => {
      setShowNextBtn(true);
    }, 19500);

    return () => timers.forEach(clearTimeout);
  }, []);

  const handleNextClick = () => {
    if (exiting) return;
    trackEvent('FireworksScene', 'next_clicked');
    setExiting(true);
    setTimeout(() => {
      onProceed?.();
    }, 1200);
  };

  return (
    <div className={`sc3-wrapper ${exiting ? 'sc3-exit' : ''}`}>
      <canvas ref={canvasRef} className="sc3-canvas" />

      {/* Colorful Floating Balloons */}
      <div className="sc3-balloons-container">
        {balloons.map((b) =>
          useBalloonFallback ? (
            <svg
              key={b.id}
              viewBox="0 0 80 120"
              className="sc3-floating-balloon sc3-svg-balloon"
              style={{
                left: b.left,
                animationDelay: b.delay,
                animationDuration: b.duration,
                '--scale': b.scale,
                '--rotation': b.rotation,
                '--hue': b.hue,
              }}
            >
              <ellipse cx="40" cy="42" rx="28" ry="34" fill="rgba(255, 99, 132, 0.4)" />
              <ellipse cx="32" cy="28" rx="7" ry="11" fill="rgba(255, 255, 255, 0.28)" />
              <path d="M40 76 Q36 96 42 118" stroke="rgba(255, 255, 255, 0.25)" fill="none" />
            </svg>
          ) : (
            <img
              key={b.id}
              src="/images/balloon-ref.png"
              className="sc3-floating-balloon"
              alt=""
              onError={() => setUseBalloonFallback(true)}
              style={{
                left: b.left,
                animationDelay: b.delay,
                animationDuration: b.duration,
                '--scale': b.scale,
                '--rotation': b.rotation,
                '--hue': b.hue,
              }}
            />
          )
        )}
      </div>

      <div className="sc3-text-layer">
        <h1 className={`sc3-word-happy ${showHappy ? 'vis' : ''}`}>Happy</h1>
        <h1 className={`sc3-word-bday ${showBirthday ? 'vis' : ''}`}>Birthday</h1>

        <div className="sc3-name-slot">
          <h1
            className={`sc3-word-ashok ${showAshok ? 'vis' : ''} ${fadeAshok ? 'fade-out' : ''}`}
          >
            {RECIPIENT.fullName}
          </h1>
          <h1 className={`sc3-word-tamil ${showTamilName ? 'vis' : ''}`}>
            {RECIPIENT.tamilName}
          </h1>
        </div>
      </div>

      <button
        className={`sc3-next-btn ${showNextBtn && !exiting ? 'show' : ''}`}
        onClick={handleNextClick}
      >
        Next →
      </button>
    </div>
  );
}
