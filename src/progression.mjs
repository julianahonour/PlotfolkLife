import { dayIndex } from './map.mjs';

const goals = [
  { event: 'work', label: 'Finish one paid shift' },
  { event: 'visit', label: 'Catch up with Nia at the café' },
  { event: 'vote', label: 'Cast today’s civic ballot' },
];

export function dailyGoal(day) {
  return goals[((dayIndex(day) % goals.length) + goals.length) % goals.length];
}

export function progressionView(player) {
  const today = player.activity?.[player.day] ?? [];
  const activityDays = Object.keys(player.activity ?? {});
  const daysInLastWeek = activityDays.filter(day => dayIndex(player.day) - dayIndex(day) < 7).length;
  const objective = dailyGoal(player.day);
  return {
    objective: objective.label,
    done: today.includes(objective.event),
    daysInLastWeek,
    totalDays: player.totalDays ?? 0,
    badges: player.badges ?? [],
  };
}

export function recordProgress(player, type) {
  if (!['work', 'visit', 'vote', 'rent', 'story', 'food'].includes(type)) return;
  player.activity ??= {};
  player.badges ??= [];
  const today = player.activity[player.day] ??= [];
  if (!today.length) player.totalDays = (player.totalDays ?? 0) + 1;
  if (!today.includes(type)) today.push(type);
  for (const date of Object.keys(player.activity)) {
    if (dayIndex(player.day) - dayIndex(date) >= 7) delete player.activity[date];
  }
  const badges = { work: 'First Paycheque', vote: 'Civic Voice', rent: 'New Keys', story: 'Loose Ends' };
  if (badges[type] && !player.badges.includes(badges[type])) player.badges.push(badges[type]);
}
