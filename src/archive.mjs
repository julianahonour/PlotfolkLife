import { STORY_DEFINITIONS } from './story-manifest.mjs';

const relatedAuthored = (theme, excluded = '') => STORY_DEFINITIONS
  .filter(story => story.theme === theme && story.id !== excluded)
  .slice(0, 3)
  .map(story => ({ id: story.id, title: story.title, label: 'Authored fictional possibility',
    perspective: story.npcs.join(', '), alternative: story.endings[0].text }));

// Only server-recorded outcomes become the player's own experiences. The
// related authored entries are clearly labelled and never posed as live users.
export function experienceArchive(player) {
  if (!player) return [];
  const entries = [];
  if (player.story === 'resolved') entries.push({
    id: 'own:jacket-honesty', category: 'Fake Life', title: 'The borrowed shine',
    outcome: 'You returned the rented jacket and spoke honestly with Nia.',
    lesson: 'An honest explanation can rebuild trust.',
    related: relatedAuthored('fake-life', 'jacket-truth'),
  });
  if (player.story === 'continued') entries.push({
    id: 'own:jacket-appearances', category: 'Fake Life', title: 'The borrowed shine',
    outcome: 'You kept up appearances after the jacket invoice came due.',
    lesson: 'A public image can become harder to maintain when records disagree.',
    related: relatedAuthored('fake-life', 'jacket-truth'),
  });
  if (player.routeStory?.stage === 'sent') entries.push({
    id: 'own:duplicated-route', category: 'Investigation', title: 'The duplicated route',
    outcome: player.routeStory.resolution === 'publish'
      ? 'You compared two physical records and asked the Chronicle for a correction.'
      : 'You compared two physical records and notified dispatch privately.',
    lesson: 'Check the source before choosing how widely to share a correction.',
    related: relatedAuthored('investigation', 'duplicated-route'),
  });
  if (player.persona?.current?.status === 'admitted') entries.push({
    id: 'own:persona-admission', category: 'Public persona', title: 'A candid conversation',
    outcome: 'You admitted an unsupported fictional claim after it was checked against city records.',
    lesson: 'A direct admission can begin restoring credibility.',
    related: relatedAuthored('fake-life'),
  });
  for (const story of player.storyEngine?.history?.slice(0, 8) ?? []) entries.push({
    id: `own:story:${story.storyId}:${story.at}`, category: story.theme, title: story.title,
    outcome: story.outcome, lesson: 'Your choice and the clues you found shaped this fictional outcome.',
    related: relatedAuthored(story.theme, story.storyId),
  });
  for (const role of player.roles?.history?.filter(item => item.type === 'activity').slice(0, 4) ?? []) entries.push({
    id: `own:role:${role.key}`, category: 'Community role', title: role.role,
    outcome: `You completed the ${role.role} activity with outcome ${role.result}.`,
    lesson: 'A completed role action grows your skill and can support shared goals.', related: [],
  });
  const wages = ['Café shift', 'Depot sorting', 'Parcel delivery'];
  for (const entry of (player.ledger ?? []).filter(item => item.amount > 0 && wages.includes(item.label)).slice(0, 5)) {
    entries.push({ id: `own:work:${entry.day}:${entry.label}`, category: 'Workplace',
      title: entry.label, outcome: `You earned ${entry.amount} fictional LifeCoins through a completed activity.`,
      lesson: 'A small completed task can open the next story.', related: relatedAuthored('workplace') });
  }
  return entries.slice(0, 12);
}
