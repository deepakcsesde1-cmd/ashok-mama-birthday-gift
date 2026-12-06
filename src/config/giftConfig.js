/**
 * CENTRALIZED GIFT CONFIGURATION FOR ASHOK KUMAR (ASHOK MAMA)
 * Edit names, captions, words, and asset paths here.
 */

export const RECIPIENT = {
  fullName: 'Ashok Kumar',
  shortName: 'Ashok Mama',
  tamilName: 'My Dear Mama',
  birthDate: '06/12/1987',
  cakeIcingText: 'Happy\n39th Birthday\nAshok Mama',
};

/**
 * Step 3: 25 Hanging Polaroids
 * Place your 25 photos inside: public/images/gallery/pic1.jpg ... pic25.jpg
 * (Supports .jpg, .jpeg, .png, or .webp automatically)
 */
const DEFAULT_CAPTIONS = [
  'Lovely Family ✨',
  'Mom & Dad 💚',
  'Timeless Moment',
  'Pure Joy',
  'Frienship',
  'Best Memories 🌟',
  'Warm Heart',
  'Family Pillar',
  'Happy Times',
  'Unforgettable Days',
  'My Nephew💫',
  'Women\'s in my Life',
  'My Cute son',
  'Special Moments',
  'My Niece',
  'Kindness Always',
  'Me in my own world',
  'Happy times',
  'Good memories',
  'Momemt never fade 💚',
  'Temple vibes',
  'My Lovely Sister',
  'Me with Nature',
  'Beautiful Moment',
  'The Better Half',
  'Always Smiling 😊',
  'Precious Times',
  'Naughty Akka Pasanga',
  'Brightest Moments ✨',
  'Chennai Days',
  'Forever Young',
  'Golden Days',
  'Me in that Era 💚',
  'Celebration',
  'Shining Star ⭐',
  'Office Memories',
  'Unbreakable Bond',
  'My Cute Son',
  'Endless Smiles',
  'The Lovely Family',
];

export const GALLERY_PHOTOS = Array.from({ length: 40 }, (_, index) => {
  const id = index + 1;
  // Varied string lengths & sway speeds for organic hanging rhythm
  const lengths = [120, 260, 165, 340, 135, 220, 310, 150, 280, 185];
  const speeds = [3.5, 4.9, 4.1, 5.8, 3.8, 4.5, 5.3, 4.0, 5.1, 4.3];

  return {
    id,
    src: `/images/gallery/pic${id}.jpg`,
    caption: DEFAULT_CAPTIONS[index] || `Memory ${id}`,
    stringLength: lengths[index % lengths.length],
    rotSpeed: speeds[index % speeds.length],
    isCurly: index % 2 === 1,
  };
});

/**
 * Step 5: Word Search ("Lovely Family Members Names")
 * Grid Size: 13x13 | Up to 10 words (A-Z only, max 13 letters each)
 * Replace these 10 placeholders with your real family member names & clues!
 */
export const WORD_SEARCH_CONFIG = {
  title: 'Lovely Family Members Names',
  subtitle: 'Search here',
  gridSize: 13,
  words: [
    { question: 'The Birthday Star', answer: 'ASHOKKUMAR' },  
    { question: 'Your Beloved Father', answer: 'PARAMASIVAM' },
    { question: 'Your Dear Mother', answer: 'LALITHA' },
    { question: 'Your Beloved Son', answer: 'SABARI' },
    { question: 'Your Precious Daughter', answer: 'RITHVIKA' },
    { question: 'Your Beloved Wife', answer: 'THANGAM' },
    { question: 'Your Dear Sister', answer: 'ANITHA' },
    { question: 'Your Dear Nephew', answer: 'DEEPAK' },
    { question: 'Your Sweet Niece', answer: 'DAKSHATA' },
    { question: 'Your Brother-in-Law', answer: 'SARAVANAKUMAR' },
  ],
};

/**
 * Step 6: Golden Memories (Up to 10 Scratch Cards)
 * Place your normal + transformed photos in:
 * - public/images/scratch/sec7pic1.jpg ... sec7pic10.jpg
 * - public/images/scratch/sec7pic1Ghibli.png ... sec7pic10Ghibli.png
 */
export const SCRATCH_CARDS = Array.from({ length: 10 }, (_, index) => {
  const id = index + 1;
  return {
    id,
    normalSrc: `/images/scratch/sec7pic${id}.jpg`,
    magicSrc: `/images/scratch/sec7pic${id}Ghibli.png`,
    label: `Golden Memory ${id}`,
  };
});

/**
 * Final Moments Gallery Hub (shown after Step 6)
 */
export const MOMENTS_HUB_CARDS = [
  { id: 'envelope', tag: 'SCENE 01', title: 'The Starlight Envelope', emoji: '✉️' },
  { id: 'fireworks', tag: 'SCENE 02', title: 'Fireworks', emoji: '🎆' },
  { id: 'gallery', tag: 'MEMORY 01', title: 'Wall of Memories', emoji: '🖼️' },
  { id: 'cake', tag: 'MEMORY 02', title: 'The Cake', emoji: '🎂' },
  { id: 'wordsearch', tag: 'MEMORY 03', title: 'Family Puzzle', emoji: '🧩' },
  { id: 'scratch', tag: 'MEMORY 04', title: 'Golden Memories', emoji: '✨' },
];
