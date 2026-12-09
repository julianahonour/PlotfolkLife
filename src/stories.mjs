const notice = 'A duplicated route number appeared on your delivery receipt.';
const evidence = Object.freeze({
  depot: {
    label: 'Check the depot’s dispatch book',
    note: 'The depot’s dispatch book lists two different streets under route 12.',
  },
  hall: {
    label: 'Check the approved street map',
    note: 'Civic Hall approved a street renaming last month. The new route number was never copied to the dispatch book.',
  },
});

export function openRouteStory(player) {
  if (player.routeStory) return;
  player.routeStory = { stage: 'investigating', evidence: [], began: player.day };
  player.journal.unshift(notice);
}

export function routeStoryActions(player) {
  const story = player.routeStory;
  if (!story) return [];
  const { inside } = player;
  if (story.stage === 'investigating') {
    if (Object.hasOwn(evidence, inside) && !story.evidence.includes(inside)) {
      return [{ option: 'read', label: evidence[inside].label }];
    }
    if (inside === 'press' && story.evidence.length === Object.keys(evidence).length) {
      return [
        { option: 'publish', label: 'Ask the Chronicle to publish the correction' },
        { option: 'internal', label: 'Ask the Chronicle to notify dispatch privately' },
      ];
    }
  }
  return [];
}

export function routeStoryHint(story) {
  if (story?.stage === 'investigating') {
    return story.evidence.length === 2 ? 'Take the dispatch book and street map findings to the Chronicle.'
      : 'Compare the Parcel Depot dispatch book and Civic Hall’s street map.';
  }
  if (story?.stage === 'sent' && story.resolution === 'publish') return 'The Chronicle will print the route correction in its next UTC issue.';
  if (story?.stage === 'sent') return 'The Chronicle sent a private note to dispatch.';
  return null;
}

export function applyRouteStory(player, option) {
  if (!routeStoryActions(player).some(action => action.option === option)) return null;
  const story = player.routeStory;
  if (option === 'read') {
    story.evidence.push(player.inside);
    player.journal.unshift(evidence[player.inside].note);
    return { publicCorrection: false };
  }
  story.stage = 'sent';
  story.resolution = option;
  story.resolvedDay = player.day;
  player.credibility = Math.min(100, player.credibility + (option === 'publish' ? 6 : 3));
  if (option === 'internal') player.clout = Math.max(0, player.clout - 1);
  player.journal.unshift(option === 'publish'
    ? 'The Chronicle scheduled a route correction backed by your records.'
    : 'You helped dispatch correct its records privately.');
  return { publicCorrection: option === 'publish' };
}
