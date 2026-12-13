// The twelve fish of Lake Sunfall. zone: 0 shallow, 1 mid-water, 2 deep.
// rarity 1 (common) .. 5 (legendary). fight = surge strength, stamina = fight length.
export const SPECIES = [
  { id: 'minnow',   name: 'Sun Minnow',        zone: 0, rarity: 1, weight: [0.1, 0.4],  price: 6,   fight: 0.5, stamina: 0.5, body: '#ffd94d', fin: '#ff9d2e', belly: '#fff3c4', pattern: 'stripe',  blurb: 'A coin with fins. The lake is full of them.' },
  { id: 'perch',    name: 'Ember Perch',       zone: 0, rarity: 1, weight: [0.3, 0.9],  price: 14,  fight: 0.8, stamina: 0.7, body: '#ff8a3d', fin: '#c94f1e', belly: '#ffe3c2', pattern: 'bands',   blurb: 'Warm as the dock boards at noon.' },
  { id: 'frogfish', name: 'Pond Hopper',       zone: 0, rarity: 2, weight: [0.4, 1.1],  price: 26,  fight: 1.0, stamina: 0.8, body: '#7ed957', fin: '#3e9b4f', belly: '#eaffd0', pattern: 'spots',   blurb: 'It croaks. Nobody knows why. It croaks.' },
  { id: 'trout',    name: 'Rainbow Trout',     zone: 1, rarity: 2, weight: [0.6, 1.8],  price: 38,  fight: 1.3, stamina: 1.0, body: '#4dc3ff', fin: '#ff5d8f', belly: '#ffe9f2', pattern: 'rainbow', blurb: 'Wears the whole sky down its flank.' },
  { id: 'catfish',  name: 'Dusk Catfish',      zone: 1, rarity: 2, weight: [1.2, 3.2],  price: 52,  fight: 1.5, stamina: 1.3, body: '#6b7fd7', fin: '#3d4a8a', belly: '#d7defc', pattern: 'whiskers', blurb: 'Whiskers first, questions later.' },
  { id: 'koi',      name: 'Festival Koi',      zone: 1, rarity: 3, weight: [0.9, 2.4],  price: 95,  fight: 1.6, stamina: 1.2, body: '#ffffff', fin: '#ff4747', belly: '#fff6ec', pattern: 'koi',     blurb: 'Painted for the festival, escaped to the lake.' },
  { id: 'pike',     name: 'Lantern Pike',      zone: 2, rarity: 3, weight: [1.8, 4.5],  price: 120, fight: 2.0, stamina: 1.4, body: '#2ec4a6', fin: '#0f7a66', belly: '#d8fff4', pattern: 'teeth',   blurb: 'Its lure glows. So does its temper.' },
  { id: 'eel',      name: 'Storm Eel',         zone: 2, rarity: 3, weight: [1.5, 3.8],  price: 140, fight: 2.2, stamina: 1.5, body: '#9b5de5', fin: '#5e2ea6', belly: '#ecd9ff', pattern: 'zigzag',  blurb: 'Only bites when the rain drums the lake.' },
  { id: 'sturgeon', name: 'Old Sturgeon',      zone: 2, rarity: 4, weight: [4.0, 9.0],  price: 260, fight: 2.6, stamina: 2.0, body: '#8d99ae', fin: '#4a5568', belly: '#edf2f4', pattern: 'armor',   blurb: 'Older than the festival. Older than the dock.' },
  { id: 'marlin',   name: 'Sky Marlin',        zone: 2, rarity: 4, weight: [3.5, 8.0],  price: 320, fight: 3.0, stamina: 1.8, body: '#00b4d8', fin: '#023e8a', belly: '#caf0f8', pattern: 'spear',   blurb: 'Leaps clean out of the water, showing off.' },
  { id: 'dragon',   name: 'Ember Dragonfish',  zone: 2, rarity: 5, weight: [5.0, 11.0], price: 650, fight: 3.6, stamina: 2.4, body: '#ef233c', fin: '#ffb703', belly: '#ffe5d9', pattern: 'dragon',  blurb: 'A rumour with scales and a price to match.' },
  { id: 'moon',     name: 'Moonwhale Calf',    zone: 1, rarity: 5, weight: [6.0, 14.0], price: 900, fight: 3.2, stamina: 2.8, body: '#cdb4db', fin: '#7b5ea7', belly: '#ffffff', pattern: 'moon',    blurb: 'It only surfaces in the golden hour. Allegedly.' },
];

export const RARITY_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['', '#b8c4ce', '#7ed957', '#4dc3ff', '#c77dff', '#ffb703'];

export const WEATHERS = [
  { id: 'sunny',  name: 'Sunny',       icon: '☀', bite: 1.0,  rare: 1.0, note: 'Calm water, honest fish.' },
  { id: 'cloudy', name: 'Cloudy',      icon: '☁', bite: 1.15, rare: 1.2, note: 'Fish rise under the grey.' },
  { id: 'rain',   name: 'Rain',        icon: '🌧', bite: 1.3,  rare: 1.5, note: 'Storm eels wake up.' },
  { id: 'golden', name: 'Golden Hour', icon: '🌇', bite: 1.1,  rare: 2.2, note: 'Legends surface in this light.' },
];

export const RODS = [
  { name: 'Bamboo Rod',    price: 0,    reel: 1.0, tensionCap: 100, note: 'Grandpa swore by it.' },
  { name: 'Carbon Rod',    price: 180,  reel: 1.35, tensionCap: 115, note: 'Reels 35% faster.' },
  { name: 'Titan Rod',     price: 520,  reel: 1.75, tensionCap: 135, note: 'Built for dragonfish.' },
  { name: 'Sunfall Rod',   price: 1200, reel: 2.3, tensionCap: 160, note: 'The festival champion\'s rod.' },
];
export const LURES = [
  { name: 'Bread Crumb',   price: 0,   rare: 1.0, bite: 1.0,  note: 'The minnows approve.' },
  { name: 'Shiny Spinner', price: 150, rare: 1.6, bite: 1.15, note: 'Rare fish notice it.' },
  { name: 'Glow Grub',     price: 420, rare: 2.4, bite: 1.3,  note: 'Deep fish cannot resist.' },
  { name: 'Moon Moth',     price: 950, rare: 3.6, bite: 1.45, note: 'Legends dream about it.' },
];
export const LINES = [
  { name: 'Cotton Line',   price: 0,   snap: 1.0, note: 'Snaps if you bully it.' },
  { name: 'Braided Line',  price: 160, snap: 1.6, note: 'Forgives a hard pull.' },
  { name: 'Steel Leader',  price: 480, snap: 2.6, note: 'Nearly unbreakable.' },
];

export const FESTIVAL_DAYS = [
  { day: 1, quota: 200,  seconds: 170, title: 'Opening Day',    weather: ['sunny', 'cloudy', 'golden'] },
  { day: 2, quota: 600,  seconds: 180, title: 'Storm Market',   weather: ['cloudy', 'rain', 'golden'] },
  { day: 3, quota: 1200, seconds: 190, title: 'Championship',   weather: ['sunny', 'rain', 'golden'] },
];
