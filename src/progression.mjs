import { dayIndex } from './map.mjs';

const goals = [
  { event: 'work', label: 'Finish one paid shift' },
  { event: 'visit', label: 'Catch up with Nia at the café' },
  { event: 'vote', label: 'Cast today’s civic ballot' },
  { event: 'role-activity', label: 'Complete a community role activity' },
  { event: 'npc-talk', label: 'Talk with a fictional neighbor' },
  { event: 'story-complete', label: 'Resolve an investigation or story' },
];
const challenges = [
  { label: 'Neighborhood correspondent', criteria: [
    ['publish-story', 'Publish a fictional story'], ['story-complete', 'Resolve a story'], ['npc-talk', 'Talk with a neighbor'],
  ] },
  { label: 'Civic collaborator', criteria: [
    ['vote', 'Cast a civic vote'], ['club-contribute', 'Contribute to a club goal'], ['role-activity', 'Complete a role activity'],
  ] },
  { label: 'A place to belong', criteria: [
    ['work', 'Complete a shift'], ['npc-talk', 'Talk with a neighbor'], ['role-activity', 'Complete a role activity'],
  ] },
];
const events = new Set(['work', 'visit', 'vote', 'rent', 'story', 'food',
  ...challenges.flatMap(challenge => challenge.criteria.map(([event]) => event))]);
const weekIndex = day => Math.floor((dayIndex(day) + 3) / 7);
function weeklyView(player) {
  const week = weekIndex(player.day);
  const challenge = challenges[week % challenges.length];
  const attempts = new Set(Object.entries(player.activity ?? {}).filter(([day]) =>
    day <= player.day && weekIndex(day) === week).flatMap(([, actions]) => actions));
  const criteria = challenge.criteria.map(([event, label]) => ({ label, done: attempts.has(event) }));
  return { title: challenge.label, criteria, complete: criteria.every(item => item.done) };
}

export function dailyGoal(day) {
  return goals[((dayIndex(day) % goals.length) + goals.length) % goals.length];
}

export function progressionView(player) {
  const today = player.activity?.[player.day] ?? [];
  const activityDays = Object.keys(player.activity ?? {});
  const daysInLastWeek = activityDays.filter(day => day <= player.day && dayIndex(player.day) - dayIndex(day) < 7).length;
  const objective = dailyGoal(player.day);
  return {
    objective: objective.label,
    done: today.includes(objective.event),
    daysInLastWeek,
    totalDays: player.totalDays ?? 0,
    badges: player.badges ?? [],
    weekly: weeklyView(player),
  };
}

export function recordProgress(player, type) {
  if (!events.has(type)) return;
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
  const weekly = weeklyView(player);
  if (weekly.complete && player.lastWeeklyReward !== weekIndex(player.day)) {
    player.lastWeeklyReward = weekIndex(player.day);
    player.xp = (player.xp ?? 0) + 5;
    if (!player.badges.includes(weekly.title)) player.badges.push(weekly.title);
    player.journal?.unshift(`Weekly challenge complete: ${weekly.title}.`);
  }
}
