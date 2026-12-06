# Assets Drop-In Guide

Place your personal media files in the folders below. Everything is wired up automatically!

## 1. Audio Files (`public/audio/`)
- `public/audio/crack.mp3` — Golden crack sound in Step 1 (Envelope)
- `public/audio/firework.mp3` — Firework pop sound in Step 2 (Fireworks)
- `public/audio/section5-music.mp3` — Celebration music in Step 4 (Cake)
- `public/audio/bg-music-3.mp3` — Background music in Step 5 (Word Search)
- `public/audio/bg-music-4.webm` — Background music in Step 6 (Scratch Cards)

## 2. 40 Polaroid Photos (`public/images/gallery/`)
- `pic1.jpg` through `pic40.jpg` (`.jpg`, `.jpeg`, `.png`, and `.webp` are all supported automatically)
- Edit captions anytime in `src/config/giftConfig.js` (`GALLERY_PHOTOS`).

## 3. Scratch Card Pairs (`public/images/scratch/`)
- Normal photos: `sec7pic1.jpg` through `sec7pic10.jpg` (`.jpg`, `.jpeg`, `.png`, `.webp`)
- Magic/transformed photos: `sec7pic1Ghibli.png` through `sec7pic10Ghibli.png` (`.png`, `.jpg`, `.jpeg`, `.webp`)

## 4. Optional Extras
- `public/fonts/GreatVibes-Regular.ttf` — Script font for the 3D cake icing text (falls back safely if omitted)
- `public/images/balloon-ref.png` — Optional balloon image for Word Search (falls back to built-in SVG balloons if omitted)

## 5. Family Names for Word Search
- Edit the 10 clues and answers inside `src/config/giftConfig.js` (`WORD_SEARCH_CONFIG.words`). Each answer can be up to 13 letters (`A-Z`).
