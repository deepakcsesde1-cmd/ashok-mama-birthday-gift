import React, { useState, useCallback, useRef } from 'react';
import { Analytics } from '@vercel/analytics/react';
import EnvelopeScene from './scenes/EnvelopeScene/EnvelopeScene';
import FireworksScene from './scenes/FireworksScene/FireworksScene';
import GalleryScene from './scenes/GalleryScene/GalleryScene';
import CakeScene from './scenes/CakeScene/CakeScene';
import WordSearchScene from './scenes/WordSearchScene/WordSearchScene';
import ScratchCardsScene from './scenes/ScratchCardsScene/ScratchCardsScene';
import MomentsHub from './scenes/MomentsHub/MomentsHub';

const FLOW_ORDER = ['envelope', 'fireworks', 'gallery', 'cake', 'wordsearch', 'scratch', 'hub'];
const COMPLETED_STORAGE_KEY = 'ashok_gift_first_visit_completed';

function getInitialScene() {
  try {
    if (window.localStorage.getItem(COMPLETED_STORAGE_KEY) === 'true') {
      return 'hub';
    }
  } catch {
    // ignore storage access issues
  }
  return 'envelope';
}

export default function App() {
  const [currentScene, setCurrentScene] = useState(getInitialScene);
  const [showFireworksBehindDoors, setShowFireworksBehindDoors] = useState(false);
  const [revisitMode, setRevisitMode] = useState(false);
  const bgMusicRef = useRef(null);

  const startBgMusic = useCallback(() => {
    if (!bgMusicRef.current) {
      const audio = new Audio('/audio/bg-music.mp3');
      audio.loop = true;
      audio.volume = 0.6;
      bgMusicRef.current = audio;
    }
    if (bgMusicRef.current.paused) {
      bgMusicRef.current.play().catch(() => {});
    }
  }, []);

  const stopBgMusic = useCallback(() => {
    if (bgMusicRef.current) {
      bgMusicRef.current.pause();
      bgMusicRef.current.currentTime = 0;
    }
  }, []);

  const markJourneyCompleted = () => {
    try {
      window.localStorage.setItem(COMPLETED_STORAGE_KEY, 'true');
    } catch {
      // ignore storage access issues
    }
  };

  const goNext = useCallback(() => {
    setShowFireworksBehindDoors(false);
    stopBgMusic();
    if (revisitMode) {
      setRevisitMode(false);
      setCurrentScene('hub');
      return;
    }

    setCurrentScene((prev) => {
      const idx = FLOW_ORDER.indexOf(prev);
      const nextScene = idx === -1 || idx >= FLOW_ORDER.length - 1 ? 'hub' : FLOW_ORDER[idx + 1];
      if (nextScene === 'hub') {
        markJourneyCompleted();
      }
      return nextScene;
    });
  }, [revisitMode]);

  const handleSelectFromHub = useCallback((sceneId) => {
    setShowFireworksBehindDoors(false);
    setRevisitMode(true);
    setCurrentScene(sceneId);
  }, []);

  const handleBackToHub = useCallback(() => {
    setShowFireworksBehindDoors(false);
    stopBgMusic();
    setRevisitMode(false);
    setCurrentScene('hub');
  }, [stopBgMusic]);

  return (
    <div className="app-stage">
      <Analytics />
      {revisitMode && currentScene !== 'hub' && (
        <button className="back-to-hub-btn" onClick={handleBackToHub}>
          ← Back to Moments
        </button>
      )}

      {/* Fireworks mounts behind the sliding doors as they open during normal Envelope flow */}
      {(currentScene === 'fireworks' ||
        (currentScene === 'envelope' && showFireworksBehindDoors && !revisitMode)) && (
        <div className="app-scene-fade" key="fireworks-layer">
          <FireworksScene onProceed={goNext} />
        </div>
      )}

      {currentScene === 'envelope' && (
        <EnvelopeScene
          key="envelope-layer"
          onDoorsOpen={() => setShowFireworksBehindDoors(true)}
          onStartBgMusic={startBgMusic}
          onProceed={() => setCurrentScene(revisitMode ? 'hub' : 'fireworks')}
        />
      )}

      {currentScene === 'gallery' && (
        <div className="app-scene-fade" key="gallery-layer">
          <GalleryScene onNext={goNext} />
        </div>
      )}

      {currentScene === 'cake' && (
        <div className="app-scene-fade" key="cake-layer">
          <CakeScene onNext={goNext} />
        </div>
      )}

      {currentScene === 'wordsearch' && (
        <div className="app-scene-fade" key="wordsearch-layer">
          <WordSearchScene onNext={goNext} />
        </div>
      )}

      {currentScene === 'scratch' && (
        <div className="app-scene-fade" key="scratch-layer">
          <ScratchCardsScene onNext={goNext} />
        </div>
      )}

      {currentScene === 'hub' && (
        <div className="app-scene-fade" key="hub-layer">
          <MomentsHub onSelectScene={handleSelectFromHub} />
        </div>
      )}
    </div>
  );
}
