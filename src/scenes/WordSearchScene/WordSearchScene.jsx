import React, { useState, useEffect, useMemo, useRef } from 'react';
import './WordSearchScene.css';
import { WORD_SEARCH_CONFIG } from '../../config/giftConfig';
import { trackEvent } from '../../utils/analytics';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
  [0, -1],
  [-1, 0],
  [-1, -1],
  [1, -1],
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateWordSearchBoard(wordsData, gridSize) {
  const sanitized = wordsData
    .slice(0, 10)
    .map((item) => ({
      ...item,
      cleanAnswer: item.answer.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, gridSize),
    }))
    .filter((item) => item.cleanAnswer.length > 0);

  const sortedWords = [...sanitized].sort((a, b) => b.cleanAnswer.length - a.cleanAnswer.length);

  for (let attempt = 0; attempt < 80; attempt++) {
    const grid = Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
    const wordsPlaced = [];

    const canPlaceWord = (word, row, col, dRow, dCol) => {
      for (let i = 0; i < word.length; i++) {
        const r = row + i * dRow;
        const c = col + i * dCol;
        if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return false;
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) return false;
      }
      return true;
    };

    const placeWord = (word, row, col, dRow, dCol) => {
      const coords = [];
      for (let i = 0; i < word.length; i++) {
        const r = row + i * dRow;
        const c = col + i * dCol;
        grid[r][c] = word[i];
        coords.push(`${r},${c}`);
      }
      return coords;
    };

    let allPlaced = true;
    for (const wd of sortedWords) {
      let placed = false;

      // First try random positions
      for (let tries = 0; tries < 300 && !placed; tries++) {
        const d = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
        const row = Math.floor(Math.random() * gridSize);
        const col = Math.floor(Math.random() * gridSize);
        if (canPlaceWord(wd.cleanAnswer, row, col, d[0], d[1])) {
          wordsPlaced.push({
            word: wd.cleanAnswer,
            coords: placeWord(wd.cleanAnswer, row, col, d[0], d[1]),
          });
          placed = true;
        }
      }

      // Deterministic exhaustive fallback scan if random missed a valid slot
      if (!placed) {
        const allDirs = shuffleArray(DIRECTIONS);
        const rows = shuffleArray(Array.from({ length: gridSize }, (_, i) => i));
        const cols = shuffleArray(Array.from({ length: gridSize }, (_, i) => i));

        outer: for (const r of rows) {
          for (const c of cols) {
            for (const [dr, dc] of allDirs) {
              if (canPlaceWord(wd.cleanAnswer, r, c, dr, dc)) {
                wordsPlaced.push({
                  word: wd.cleanAnswer,
                  coords: placeWord(wd.cleanAnswer, r, c, dr, dc),
                });
                placed = true;
                break outer;
              }
            }
          }
        }
      }

      if (!placed) {
        allPlaced = false;
        break;
      }
    }

    if (allPlaced) {
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          if (grid[r][c] === '') {
            grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
          }
        }
      }
      return { grid, wordsPlaced, activeWords: sanitized };
    }
  }

  return null;
}

export default function WordSearchScene({ onNext }) {
  const GRID_SIZE = WORD_SEARCH_CONFIG.gridSize || 13;
  const [boardData, setBoardData] = useState(null);
  const [foundWords, setFoundWords] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectionStart, setSelectionStart] = useState(null);
  const [currentSelection, setCurrentSelection] = useState([]);
  const [completed, setCompleted] = useState(false);
  const [hintedCell, setHintedCell] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileQuestionIndex, setMobileQuestionIndex] = useState(0);
  const [useBalloonFallback, setUseBalloonFallback] = useState(false);

  const boardRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 900);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const balloons = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        left: `${-5 + Math.random() * 110}%`,
        delay: `${Math.random() * 10}s`,
        duration: `${11 + Math.random() * 14}s`,
        scale: 0.35 + Math.random() * 0.7,
        rotation: `${-20 + Math.random() * 40}deg`,
      })),
    []
  );

  useEffect(() => {
    const board = generateWordSearchBoard(WORD_SEARCH_CONFIG.words, GRID_SIZE);
    setBoardData(board);
  }, [GRID_SIZE]);

  const handlePointerDown = (r, c) => {
    setIsDragging(true);
    setSelectionStart({ r, c });
    setCurrentSelection([`${r},${c}`]);
  };

  const handlePointerEnter = (r, c) => {
    if (!isDragging || !selectionStart) return;

    const dr = r - selectionStart.r;
    const dc = c - selectionStart.c;

    if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      const stepR = steps === 0 ? 0 : dr / steps;
      const stepC = steps === 0 ? 0 : dc / steps;

      const newSelection = [];
      for (let i = 0; i <= steps; i++) {
        newSelection.push(`${selectionStart.r + i * stepR},${selectionStart.c + i * stepC}`);
      }
      setCurrentSelection(newSelection);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (currentSelection.length > 0 && boardData) {
      const selectedWordStr = currentSelection
        .map((coord) => {
          const [r, c] = coord.split(',').map(Number);
          return boardData.grid[r][c];
        })
        .join('');

      const reverseSelectedWordStr = selectedWordStr.split('').reverse().join('');

      const matchedWord = boardData.wordsPlaced.find(
        (wp) =>
          (wp.word === selectedWordStr || wp.word === reverseSelectedWordStr) &&
          !foundWords.includes(wp.word)
      );

      if (matchedWord) {
        const newFound = [...foundWords, matchedWord.word];
        trackEvent('WordSearchScene', 'word_found', {
          word: matchedWord.word,
          foundOrder: newFound.length,
        });
        setFoundWords(newFound);
        setHintedCell(null);
        if (newFound.length === boardData.activeWords.length) {
          trackEvent('WordSearchScene', 'puzzle_complete', {
            totalWords: boardData.activeWords.length,
          });
          setTimeout(() => setCompleted(true), 1200);
        }
      }
    }

    setCurrentSelection([]);
  };

  const giveHint = () => {
    if (!boardData) return;
    trackEvent('WordSearchScene', 'hint_used', { hintsTotal: 'increment' });

    const nextUnfound = boardData.activeWords.find((wd) => !foundWords.includes(wd.cleanAnswer));
    if (nextUnfound) {
      const targetWord = boardData.wordsPlaced.find((wp) => wp.word === nextUnfound.cleanAnswer);
      if (targetWord && targetWord.coords.length > 0) {
        setHintedCell(targetWord.coords[0]);
        const index = boardData.activeWords.findIndex(
          (wd) => wd.cleanAnswer === nextUnfound.cleanAnswer
        );
        if (index !== -1) setMobileQuestionIndex(index);
      }
    }
  };

  if (!boardData) return null;

  const activeWords = boardData.activeWords;

  return (
    <div
      className="section6-container"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <audio autoPlay loop src="/audio/bg-music-3.mp3" style={{ display: 'none' }} />

      {/* Floating Emerald Balloons Background */}
      <div className="s6-balloons-container">
        {balloons.map((b) =>
          useBalloonFallback ? (
            <svg
              key={b.id}
              viewBox="0 0 80 120"
              className="s6-floating-balloon s6-svg-balloon"
              style={{
                left: b.left,
                animationDelay: b.delay,
                animationDuration: b.duration,
                '--scale': b.scale,
                '--rotation': b.rotation,
              }}
            >
              <ellipse cx="40" cy="42" rx="28" ry="34" fill="rgba(16, 185, 129, 0.32)" />
              <ellipse cx="32" cy="28" rx="7" ry="11" fill="rgba(167, 243, 208, 0.28)" />
              <path d="M40 76 Q36 96 42 118" stroke="rgba(167, 243, 208, 0.3)" fill="none" />
            </svg>
          ) : (
            <img
              key={b.id}
              src="/images/balloon-ref.png"
              className="s6-floating-balloon"
              alt=""
              onError={() => setUseBalloonFallback(true)}
              style={{
                left: b.left,
                animationDelay: b.delay,
                animationDuration: b.duration,
                '--scale': b.scale,
                '--rotation': b.rotation,
              }}
            />
          )
        )}
      </div>

      <div className={`success-overlay ${completed ? 'show' : ''}`}>
        <div className="success-content">
          <h2>You found all the Names!</h2>
          <p>Every family bond makes this journey unforgettable.</p>
          <button className="next-section-btn s6-next" onClick={onNext}>
            Next Section
          </button>
        </div>
      </div>

      <div className="s6-header">
        <h1>{WORD_SEARCH_CONFIG.title}</h1>
      </div>

      <div className="s6-content">
        <div className="s6-board-column">
          <p className="s6-search-prompt">
            <span>{WORD_SEARCH_CONFIG.subtitle}</span>
            <span className="s6-down-arrow" aria-hidden="true">
              ↓
            </span>
          </p>
          <div className="s6-board-container">
          <div
            className="s6-grid"
            ref={boardRef}
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
            }}
            onTouchMove={(e) => {
              if (!isDragging) return;
              const touch = e.touches[0];
              const el = document.elementFromPoint(touch.clientX, touch.clientY);
              if (el && el.hasAttribute('data-r')) {
                const r = parseInt(el.getAttribute('data-r'), 10);
                const c = parseInt(el.getAttribute('data-c'), 10);
                handlePointerEnter(r, c);
              }
            }}
          >
            {boardData.grid.map((row, r) =>
              row.map((char, c) => {
                const coord = `${r},${c}`;
                const isSelected = currentSelection.includes(coord);
                const isFound = boardData.wordsPlaced.some(
                  (wp) => foundWords.includes(wp.word) && wp.coords.includes(coord)
                );
                const isHinted = hintedCell === coord;

                return (
                  <div
                    key={coord}
                    className={`s6-cell ${isSelected ? 'selected' : ''} ${
                      isFound ? 'found' : ''
                    } ${isHinted ? 'hinted' : ''}`}
                    data-r={r}
                    data-c={c}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handlePointerDown(r, c);
                    }}
                    onPointerEnter={(e) => {
                      e.preventDefault();
                      handlePointerEnter(r, c);
                    }}
                  >
                    {char}
                  </div>
                );
              })
            )}
          </div>
          </div>
        </div>

        <div className="s6-questions">
          {isMobile ? (
            <div className="mobile-question-carousel">
              <button
                className="carousel-nav-btn"
                onClick={() =>
                  setMobileQuestionIndex(
                    (prev) => (prev - 1 + activeWords.length) % activeWords.length
                  )
                }
              >
                &#10094;
              </button>
              <div className="carousel-question-wrapper">
                {(() => {
                  const item = activeWords[mobileQuestionIndex];
                  const isFound = foundWords.includes(item.cleanAnswer);
                  return (
                    <div className={`s6-question-item ${isFound ? 'completed' : ''} mobile-card`}>
                      <div className="q-number">{mobileQuestionIndex + 1}</div>
                      <div className="q-text">
                        <div className="q-title">{item.question}</div>
                        <div className="q-answer">
                          {isFound ? item.cleanAnswer : '_ '.repeat(item.cleanAnswer.length)}
                        </div>
                      </div>
                      {isFound && <div className="q-check">✔</div>}
                    </div>
                  );
                })()}
              </div>
              <button
                className="carousel-nav-btn"
                onClick={() =>
                  setMobileQuestionIndex((prev) => (prev + 1) % activeWords.length)
                }
              >
                &#10095;
              </button>
            </div>
          ) : (
            <div className="s6-questions-list">
              {activeWords.map((item, idx) => {
                const isFound = foundWords.includes(item.cleanAnswer);
                return (
                  <div key={idx} className={`s6-question-item ${isFound ? 'completed' : ''}`}>
                    <div className="q-number">{idx + 1}</div>
                    <div className="q-text">
                      <div className="q-title">{item.question}</div>
                      <div className="q-answer">
                        {isFound ? item.cleanAnswer : '_ '.repeat(item.cleanAnswer.length)}
                      </div>
                    </div>
                    {isFound && <div className="q-check">✔</div>}
                  </div>
                );
              })}
            </div>
          )}

          {!completed && (
            <button className="s6-hint-btn" onClick={giveHint}>
              💡 Need a Hint?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
