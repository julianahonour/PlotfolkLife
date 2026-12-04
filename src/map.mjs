export const city = [
  { id: 'cafe', name: 'Sunbeam Café', x: -12, z: -9, color: '#e5a252', object: 'Service counter' },
  { id: 'depot', name: 'Parcel Depot', x: -12, z: 10, color: '#709eaf', object: 'Dispatch desk' },
  { id: 'market', name: 'Corner Market', x: 12, z: -9, color: '#d57866', object: 'Shop counter' },
  { id: 'home', name: 'Juniper Apartments', x: 12, z: 10, color: '#b6a4cc', object: 'Bed & kitchenette' },
  { id: 'hall', name: 'Civic Hall', x: 0, z: -19, color: '#e3c48b', object: 'Ballot box' },
  { id: 'press', name: 'City Chronicle', x: 0, z: 19, color: '#89a275', object: 'News desk' },
];

export const backgrounds = ['Lurker', 'Memelord', 'Keyboard Warrior', 'Karma Farmer', 'Moderator', 'Hustler', 'Investigator', 'Wholesome One', 'Conspiracy Enthusiast', 'Fake Millionaire'];
export const names = ['Ari', 'Bex', 'Cass', 'Dee', 'Em', 'Fin'];
export const skins = ['#f2bd8b', '#ce8b60', '#9a5c42', '#63382e'];
export const outfits = ['#316b59', '#ba5548', '#554e91', '#d09435'];
export const aspirations = ['A place of my own', 'A name people trust', 'A neighborhood worth knowing'];
export const recipes = [['bread', 'tomato', 'cheese'], ['bread', 'cheese', 'tomato'], ['tomato', 'bread', 'cheese']];
export const dailyKey = now => new Date(now).toISOString().slice(0, 10);
export const dayIndex = day => Math.floor(Date.parse(day) / 86400000);
export const target = (day, job) => job === 'delivery' ? ['market', 'press'][dayIndex(day) % 2] : ['blue', 'amber', 'green'][dayIndex(day) % 3];
