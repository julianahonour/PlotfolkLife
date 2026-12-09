import {
  isPublicZone, isPresenceId, isValidPosition, isPublicAppearance, PRESENCE_TTL,
  MOVEMENT_INTERVAL, SLOW_MOVEMENT_INTERVAL, ZONE_CAPACITY,
} from './presence-protocol.mjs';

export const PRESENCE_BUDGET = 36;
export const PRESENCE_KEY_TTL_SECONDS = 10;
const JOIN_WAIT = 1_500;
const MIN_UPDATE_INTERVAL = 225;

export function readPresence(raw) {
  return raw == null ? { active: {}, sentAt: [] } : JSON.parse(raw);
}

export function isMovementRequest(message) {
  return Boolean(message && isPublicZone(message.zone) && isPresenceId(message.session) &&
    Number.isSafeInteger(message.seq) && message.seq > 0 && typeof message.snapshot === 'boolean' &&
    isValidPosition(message.zone, message));
}

export function updatePresence(state, player, userId, message, now, newId) {
  if (!isMovementRequest(message)) return { status: 400 };
  if (!player || message.zone !== (player.inside ?? 'street')) return { status: 403 };

  for (const [id, record] of Object.entries(state.active)) {
    if (now - record.position.at >= PRESENCE_TTL) delete state.active[id];
  }

  const { zone, session, seq } = message;
  const own = state.active[userId];
  const sameZone = own?.zone === zone;
  if (sameZone && own.session !== session && now - own.position.at < PRESENCE_TTL) {
    return { status: 409, next: JOIN_WAIT };
  }
  if (sameZone && (seq <= own.position.seq || now - own.position.at < MIN_UPDATE_INTERVAL)) {
    return { status: 429, next: SLOW_MOVEMENT_INTERVAL };
  }

  const neighbors = Object.entries(state.active)
    .filter(([id, record]) => id !== userId && record.zone === zone)
    .map(([, record]) => record.position);
  if (neighbors.length >= ZONE_CAPACITY && !sameZone) return { status: 429, next: JOIN_WAIT };

  if (sameZone) {
    const elapsed = (now - own.position.at) / 1000;
    const speed = zone === 'street' && player.bike ? 8.4 : 5;
    if (Math.hypot(message.x - own.position.x, message.z - own.position.z) > speed * elapsed + 2.5) {
      return { status: 409, next: JOIN_WAIT };
    }
  }

  state.sentAt = state.sentAt.filter(at => now - at < 1000);
  if (state.sentAt.length >= PRESENCE_BUDGET) return { status: 429, next: SLOW_MOVEMENT_INTERVAL };
  const appearance = {
    name: player.name,
    skin: player.skin,
    hair: player.hair,
    outfit: player.outfit,
    ...(player.face === undefined ? {} : { face: player.face }),
    ...(player.accessory === undefined ? {} : { accessory: player.accessory }),
    showpiece: Boolean(player.showpiece),
  };
  if (!isPublicAppearance(appearance)) return { status: 403 };
  state.sentAt.push(now);

  const position = {
    id: sameZone ? own.position.id : newId(),
    seq,
    x: Math.round(message.x * 100) / 100,
    z: Math.round(message.z * 100) / 100,
    angle: Math.round(message.angle * 100) / 100,
    at: now,
    appearance,
  };
  state.active[userId] = { zone, session, position };

  return {
    status: 200,
    position,
    next: state.sentAt.length > 32 ? SLOW_MOVEMENT_INTERVAL : MOVEMENT_INTERVAL,
    ...(message.snapshot || !sameZone ? { players: neighbors } : {}),
  };
}
