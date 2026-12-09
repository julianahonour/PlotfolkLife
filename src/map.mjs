export const city = [
  { id: 'cafe', name: 'Sunbeam Café', district: 'Thread Square', x: -12, z: -9, color: '#e5a252', object: 'Service counter' },
  { id: 'depot', name: 'Parcel Depot', district: 'Mystery District', x: -12, z: 10, color: '#709eaf', object: 'Dispatch desk' },
  { id: 'market', name: 'Corner Market', district: 'Persona Hills', x: 12, z: -9, color: '#d57866', object: 'Shop counter' },
  { id: 'home', name: 'Juniper Apartments', district: 'Lurker Village', x: 12, z: 10, color: '#b6a4cc', object: 'Bed & kitchenette' },
  { id: 'hall', name: 'Civic Hall', district: 'Drama Court', x: 0, z: -19, color: '#e3c48b', object: 'Ballot box' },
  { id: 'press', name: 'City Chronicle', district: 'Story Quarter', x: 0, z: 19, color: '#89a275', object: 'News desk' },
  { id: 'arcade', name: 'Meme Arcade', district: 'Meme and Gaming District', x: -21, z: 19, color: '#8c76a9', object: 'Arcade console' },
  { id: 'commons', name: 'Community Commons', district: 'Community District', x: 21, z: 19, color: '#72a998', object: 'Garden table' },
];

export const backgrounds = ['Lurker', 'Memelord', 'Keyboard Warrior', 'Karma Farmer', 'Moderator', 'Hustler', 'Investigator', 'Wholesome One', 'Conspiracy Enthusiast', 'Fake Millionaire'];
// Curated fictional names avoid unrestricted public text while permitting
// thousands of combinations. The original six names remain valid for saves.
export const names = ['Ari', 'Bex', 'Cass', 'Dee', 'Em', 'Fin', 'Gia', 'Hale', 'Ivy', 'Jules', 'Kai', 'Leni', 'Mika', 'Nico', 'Oli', 'Pax', 'Quinn', 'Remy', 'Sage', 'Tavi', 'Uma', 'Vero', 'Wren', 'Xavi', 'Yara', 'Zuri', 'Ada', 'Bryn', 'Cleo', 'Dara', 'Eli', 'Faye', 'Gio', 'Hana', 'Imani', 'Jori', 'Kemi', 'Luca', 'Mara', 'Noor', 'Orin', 'Pia', 'Rafi', 'Sola', 'Tala', 'Uri', 'Veda', 'Willa',
  'Alba', 'Ansel', 'Arden', 'Aven', 'Bea', 'Bram', 'Cato', 'Ceri', 'Cian', 'Cora', 'Dax', 'Delia', 'Elio', 'Enya', 'Esme', 'Fern', 'Flint', 'Freya', 'Greer', 'Idris', 'Ines', 'Isla', 'Juno', 'Kato', 'Koa', 'Leif', 'Mina', 'Neri', 'Nola', 'Oren', 'Orla', 'Petra', 'Rain', 'Rhea', 'Rio', 'Roan', 'Rune', 'Sable', 'Seren', 'Skye', 'Sol', 'Teal', 'Thea', 'Tide', 'Tove', 'Vale', 'Zane', 'Zia'];
export const surnames = ['', 'Ash', 'Bell', 'Bright', 'Cedar', 'Cove', 'Dawn', 'Ember', 'Field', 'Frost', 'Grove', 'Hart', 'Hollow', 'Juniper', 'Kite', 'Lane', 'Lark', 'Marsh', 'Moss', 'North', 'Oak', 'Page', 'Quill', 'Reed', 'River', 'Rowan', 'Shore', 'Stone', 'Vale', 'West', 'Wilder', 'Wren',
  'Alder', 'Alderwick', 'Brook', 'Bracken', 'Briar', 'Caldera', 'Cloud', 'Copper', 'Crag', 'Dune', 'Elm', 'Finch', 'Flint', 'Glen', 'Heather', 'Heron', 'Lumen', 'Meadow', 'Meridian', 'Moon', 'Morrow', 'Otter', 'Pine', 'Rain', 'Ridge', 'Saffron', 'Sedge', 'Spruce', 'Thistle', 'Wisp', 'Wood', 'Yew'];
export const fictionalName = (first, last = '') => `${first}${last ? ' ' + last : ''}`;
const firstNames = new Set(names);
const lastNames = new Set(surnames);
export function validFictionalName(value) {
  if (typeof value !== 'string' || value.length > 32) return false;
  const space = value.indexOf(' ');
  if (space < 0) return firstNames.has(value);
  return firstNames.has(value.slice(0, space)) && value.length > space + 1 && lastNames.has(value.slice(space + 1));
}
export const skins = ['#f2bd8b', '#ce8b60', '#9a5c42', '#63382e'];
export const outfits = ['#316b59', '#ba5548', '#554e91', '#d09435', '#345b7a', '#885963', '#416664'];
export const outfitLabels = ['Juniper', 'Clay', 'Iris', 'Ochre', 'Harbor', 'Mulberry', 'Pinewash'];
export const hairstyles = ['Crop', 'Quiff', 'Cloud', 'Side sweep', 'Twin coils', 'Close shave'];
export const faceStyles = ['Bright eyes', 'Soft smile', 'Freckles'];
export const accessories = ['None', 'Round glasses', 'Bandana', 'City pin'];
export const cityPinXp = 30;
export function validAppearance({ skin, outfit, hair, face = 0, accessory = 0 }) {
  return skins.includes(skin) && outfits.includes(outfit) &&
    [hair, face, accessory].every(Number.isInteger) &&
    hair >= 0 && hair < hairstyles.length && face >= 0 && face < faceStyles.length &&
    accessory >= 0 && accessory < accessories.length;
}
export const aspirations = ['A place of my own', 'A name people trust', 'A neighborhood worth knowing'];
export const recipes = [['bread', 'tomato', 'cheese'], ['bread', 'cheese', 'tomato'], ['tomato', 'bread', 'cheese']];
export const dailyKey = now => new Date(now).toISOString().slice(0, 10);
export const dayIndex = day => Math.floor(Date.parse(day) / 86400000);
export const target = (day, job) => job === 'delivery' ? ['market', 'press'][dayIndex(day) % 2] : ['blue', 'amber', 'green'][dayIndex(day) % 3];
