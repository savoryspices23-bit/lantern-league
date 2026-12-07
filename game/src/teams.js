// The two clubs of Lantern League: their kits, their squads and the shape they line up in.

export const TEAMS = [
  {
    id: 0,
    name: 'Saffron Kites',
    short: 'KITES',
    shirt: '#f4a620',
    trim: '#8c1d2c',
    shorts: '#40141f',
    keeper: '#7fdc5a',
    fans: ['#f4a620', '#ffd66b', '#b3362f'],
    squad: ['Okoro', 'Vale', 'Brandt', 'Mirza', 'Quill', 'Tane'],
  },
  {
    id: 1,
    name: 'Indigo Herons',
    short: 'HERONS',
    shirt: '#4646c8',
    trim: '#f1f3ff',
    shorts: '#1b1b56',
    keeper: '#ff7fb6',
    fans: ['#4646c8', '#8d8df0', '#e6e8ff'],
    squad: ['Ferro', 'Lindqvist', 'Abara', 'Sato', 'Dunmore', 'Reyes'],
  },
];

/**
 * The six-a-side shape: where each slot stands, as a fraction of the pitch measured from its own
 * goal line (x) and from the top touchline (y).
 */
export const FORMATION = [
  { role: 'keeper', x: 0.03, y: 0.5, number: 1 },
  { role: 'back', x: 0.2, y: 0.3, number: 4 },
  { role: 'back', x: 0.2, y: 0.7, number: 5 },
  { role: 'mid', x: 0.36, y: 0.5, number: 8 },
  { role: 'forward', x: 0.52, y: 0.27, number: 9 },
  { role: 'forward', x: 0.52, y: 0.73, number: 11 },
];

export const SKIN_TONES = ['#f1c9a5', '#d9a37a', '#a86e48', '#7a4a2e', '#e8b98f', '#c68a5e'];
export const HAIR_TONES = ['#2a1b12', '#111111', '#6b3f1d', '#c9a227', '#3b2a20', '#8a8a8a'];
