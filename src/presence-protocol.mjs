import { city, validFictionalName, outfits, skins } from './map.mjs';

export const PRESENCE_TTL = 5_000;
export const MOVEMENT_INTERVAL = 250;
export const SLOW_MOVEMENT_INTERVAL = 500;
export const ZONE_CAPACITY = 8;
export const PRESENCE_ZONES = ['street', ...city.filter(site => site.id !== 'home').map(site => site.id)];

export const channelFor = zone => 'plotfolk-presence-' + zone;
export const isPublicZone = zone => PRESENCE_ZONES.includes(zone);
export const isPresenceId = value => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);

export function isValidPosition(zone, value) {
  if (!value || !Number.isFinite(value.x) || !Number.isFinite(value.z) || !Number.isFinite(value.angle) ||
      Math.abs(value.angle) > Math.PI + .01) return false;
  return zone === 'street'
    ? Math.abs(value.x) <= 25 && Math.abs(value.z) <= 27
    : Math.abs(value.x) <= 6.32 && Math.abs(value.z) <= 6.08;
}

export function isPublicAppearance(appearance) {
  return appearance && validFictionalName(appearance.name) && skins.includes(appearance.skin) &&
    outfits.includes(appearance.outfit) && [0, 1, 2].includes(appearance.hair) &&
    typeof appearance.showpiece === 'boolean';
}

export function isPublicPresence(zone, value) {
  return value && isPresenceId(value.id) && Number.isSafeInteger(value.seq) && value.seq > 0 &&
    Number.isSafeInteger(value.at) && isValidPosition(zone, value) && isPublicAppearance(value.appearance);
}
