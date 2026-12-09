import { neighborViews, talkToNeighbor, NeighborError } from './neighbors.mjs';
import { applyRouteStory, openRouteStory } from './stories.mjs';
import { advanceLoan, openLoan, repayLoan, LoanError } from './loans.mjs';
import { progressionView, recordProgress } from './progression.mjs';
import { createStoryFeed, publishStory, respondToStory, addStoryFollowup, publicStory, StoryInputError } from './fake-stories.mjs';
import { presentPersona, checkPersonaClaim, reconcilePersona, publicPersona, privateReality, PersonaError } from './fake-life.mjs';
import { experienceArchive } from './archive.mjs';
import { storyOpportunities, startStory, inspectStoryEvidence, chooseStory, processStoryEffects, precedingStory, StoryEngineError } from './story-engine.mjs';
import { ROLE_DEFINITIONS, roleChallenge, roleView, selectRole, performRoleActivity, RoleActivityError } from './role-activities.mjs';
import { ensureCommunities, registerCommunityHandle, communityView, resolvePublicHandle, createClub, joinClub, leaveClub, contributeClubGoal, proposeImprovement, voteImprovement, setCommunityPrivacy, reportVirtualClub, requestFriendship, answerFriendship, blockCharacter, unblockCharacter, inviteHomeVisit, answerHomeVisit, inviteClub, declineClubInvite, setClubRole, clubReviewQueue, resolveVirtualReport, eraseCommunityPlayer, CommunityError } from './communities.mjs';
import { city, backgrounds, validFictionalName, validAppearance, cityPinXp, aspirations, recipes, dailyKey, dayIndex, target } from './map.mjs';

const startingNeeds = { hunger: 85, energy: 85, hygiene: 85, happiness: 75, social: 60 };
const changed = (value, amount) => Math.max(0, Math.min(100, value + amount));
export const createWorld = () => ({ version: 1, players: {}, days: {}, storyFeed: createStoryFeed() });
export class GameError extends Error {}

function requireThat(condition, message) {
  if (!condition) throw new GameError(message);
}

function getDay(world, day) {
  return world.days[day] ??= { ballot: {}, votes: { meals: 0, transit: 0 }, shifts: 0 };
}

export function cityState(world, now) {
  const day = dailyKey(now);
  const yesterday = new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10);
  const before = world.days[yesterday]?.votes;
  const policy = before && before.meals !== before.transit ? (before.meals > before.transit ? 'meals' : 'transit') : null;
  const current = world.days[day];
  const storiesToday = current?.storiesPublished ?? (world.storyFeed?.entries ?? []).filter(entry => entry.day === day).length;
  return {
    day, policy, routeCorrection: !!world.days[yesterday]?.routeCorrection, votes: current?.votes ?? { meals: 0, transit: 0 }, shifts: current?.shifts ?? 0,
    storiesToday, communityStories: current?.communityStories ?? [], storyCorrections: current?.storyCorrections ?? [],
    storyDevelopments: current?.storyDevelopments ?? [],
    routeDispatch: Boolean(world.days[yesterday]?.routeDispatch),
    headlineSource: policy ? 'Shared fictional ballot outcome' : 'Authored fictional city setting',
    foodPrice: policy === 'meals' ? 3 : 7,
    parcelPay: policy === 'transit' ? 24 : 18,
    headline: policy === 'meals' ? 'City vote brings cheaper meals to the market' :
      policy === 'transit' ? 'City vote boosts parcel delivery wages' :
        ['Market Day at Juniper Square', 'The depot has a new parcel route', 'Sunbeam Café opens its daily counter'][dayIndex(day) % 3],
  };
}

function chronicleHistory(world, now) {
  const today = dailyKey(now);
  return Object.keys(world.days).filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day) && day < today && Number.isFinite(Date.parse(day)))
    .sort().reverse().slice(0, 7).map(day => cityState(world, Date.parse(day)));
}

export function snapshot(world, id, now) {
  const player = world.players[id];
  const stories = (world.storyFeed?.entries ?? []).slice(0, 20).map(entry => ({
    ...publicStory(entry), mine: entry.authorId === id,
  }));
  const personas = Object.values(world.players).filter(character => character.persona?.current)
    .slice(0, 20).map(publicPersona);
  if (!player) return { city: cityState(world, now), player: null, signedIn: Boolean(id), stories, personas };
  const view = structuredClone(player);
  advance(view, now);
  delete view.requests;
  if (view.loan) delete view.loan.payments;
  view.progression = progressionView(view);
  delete view.activity;
  const events = ['follow-up', 'daily', 'investigate', 'visit', 'read', 'help', 'publish', 'buy', 'rent', 'vote', 'work', 'delivery'];
  const offers = new Map();
  for (const event of events) for (const story of storyOpportunities(view, world, now, event, Infinity)) {
    if (!offers.has(story.id)) offers.set(story.id, { id: story.id, title: story.title, event, theme: story.theme,
      ...(event === 'follow-up' ? { follows: precedingStory(view, story, now).title } : {}) });
  }
  const storyOffers = [...offers.values()].slice(0, 8);
  const neighbors = neighborViews(view, now);
  delete view.neighbors;
  const roles = roleView(view, world, now);
  const roleTask = roles.active ? roleChallenge(roles.active, now, { world, player: view, actorId: id }) : null;
  const communitiesInitialized = Boolean(world.communities);
  return { city: cityState(world, now), player: view, signedIn: true, stories, personas,
    privateReality: privateReality(view), archive: experienceArchive(view), storyOffers, roles, roleTask, neighbors,
    previousEditions: chronicleHistory(world, now),
    communities: communityView({ players: world.players,
      communities: world.communities ? structuredClone(world.communities) : undefined }, id, now), communitiesInitialized };
}

function advance(player, now) {
  const day = dailyKey(now);
  const elapsed = Math.max(0, Math.floor((now - player.updatedAt) / 900000));
  if (elapsed > 0) {
    for (const need of Object.keys(player.needs)) {
      player.needs[need] = Math.max(Math.min(player.needs[need], 35), player.needs[need] - Math.min(25, elapsed * (need === 'hunger' ? 3 : 1)));
    }
    player.updatedAt += elapsed * 900000;
  }
  if (player.day === day) return;
  player.day = day;
  player.completed = [];
  player.job = null;
  advanceLoan(player, day);
  if (player.showpiece && player.cash < 28) {
    player.story = 'overdue';
    player.journal.unshift('The jacket rental came due. Nia asked about the unopened invoice.');
  } else if (player.showpiece) {
    pay(player, -28, 'Showpiece renewal');
  }
  if (player.rented) {
    if (player.cash >= 8) pay(player, -8, 'Apartment rent');
    else {
      player.rented = false;
      player.journal.unshift('Juniper moved you back to the starter room after a missed rent payment.');
    }
  }
  player.journal = player.journal.slice(0, 20);
}

function pay(player, amount, label) {
  requireThat(player.cash + amount >= 0, 'You need more LifeCoins.');
  player.cash += amount;
  player.ledger.unshift({ amount, label, day: player.day });
  player.ledger = player.ledger.slice(0, 20);
}

function fictionalEvidence(player) {
  const evidence = [];
  if (player.showpiece || ['attention', 'overdue', 'resolved', 'continued'].includes(player.story)) evidence.push('life:jacket-rental');
  if (player.routeStory?.stage === 'sent') evidence.push('route:records');
  if (player.completed.includes('cafe')) evidence.push('work:cafe-shift');
  if (player.completed.includes('delivery')) evidence.push('work:delivery-shift');
  return evidence;
}

function at(player, location) {
  requireThat(player.inside === location, 'Visit that building first.');
}

function finish(player, community, amount) {
  const { kind } = player.job;
  pay(player, amount, kind === 'cafe' ? 'Café shift' : kind === 'delivery' ? 'Parcel delivery' : 'Depot sorting');
  player.completed.push(kind);
  player.skills[kind]++;
  player.xp += 10;
  player.needs.energy = changed(player.needs.energy, -14);
  player.needs.hunger = changed(player.needs.hunger, -8);
  player.job = null;
  community.shifts++;
  recordProgress(player, 'work');
  if (kind === 'delivery') openRouteStory(player);
}

export function apply(world, id, action, now) {
  requireThat(id && typeof id === 'string', 'Sign in to Reddit to save your life.');
  requireThat(action && typeof action === 'object' && typeof action.type === 'string' &&
    typeof action.key === 'string' && /^[a-zA-Z0-9-]{8,64}$/.test(action.key), 'Invalid action.');
  processStoryEffects(world, now);
  const state = cityState(world, now);
  let player = world.players[id];
  if (player?.requests.some(request => request.key === action.key)) return snapshot(world, id, now);
  if (action.type === 'create') {
    requireThat(!player, 'Your character already exists.');
    requireThat(validFictionalName(action.name) && backgrounds.includes(action.background) &&
      aspirations.includes(action.aspiration) && validAppearance(action) && (action.accessory ?? 0) < 3, 'Choose valid character options.');
    const bonus = backgrounds.indexOf(action.background);
    player = world.players[id] = {
      version: 1, name: action.name, background: action.background, aspiration: action.aspiration,
      skin: action.skin, outfit: action.outfit, hair: action.hair, face: action.face ?? 0, accessory: action.accessory ?? 0, cash: 32 + (bonus % 3) * 4,
      savings: 0, clout: bonus % 4, credibility: 55 - (bonus % 3) * 4, trust: 10, xp: 0,
      needs: { ...startingNeeds }, day: state.day, updatedAt: now, inside: null,
      completed: [], requests: [], job: null, skills: { cafe: 0, delivery: 0, sorting: 0 },
      rented: false, chair: false, bike: false, showpiece: false, story: null, spoke: null,
      journal: ['Moved into Juniper’s starter room.'], ledger: [],
    };
  } else {
    requireThat(player, 'Make a character first.');
    advance(player, now);
    const recent = player.requests.filter(request => now - request.at < 1000);
    requireThat(recent.length < 8, 'Give the city a moment and try again.');
    switch (action.type) {
      case 'npc-talk':
        try { talkToNeighbor(player, action.npcId, action.choice, now); }
        catch (error) { if (error instanceof NeighborError) throw new GameError(error.message); throw error; }
        break;
      case 'wardrobe':
        at(player, 'home');
        requireThat(validAppearance(action), 'Choose valid wardrobe options.');
        requireThat((action.accessory ?? 0) !== 3 || player.xp >= cityPinXp, 'Earn 30 experience to wear the city pin.');
        Object.assign(player, { skin: action.skin, outfit: action.outfit, hair: action.hair,
          face: action.face ?? 0, accessory: action.accessory ?? 0 });
        break;
      case 'rename':
        requireThat(validFictionalName(action.name), 'Choose a name from the fictional name catalogue.');
        requireThat(player.name !== action.name, 'That is already your name.');
        player.name = action.name;
        player.journal.unshift(`You chose the name ${action.name} for your life in Juniper.`);
        break;
      case 'persona-present': {
        at(player, 'market');
        try { presentPersona(player, { claim: action.claim, framing: action.framing, key: action.key }, now); }
        catch (error) { if (error instanceof PersonaError) throw new GameError(error.message); throw error; }
        player.journal.unshift('You chose how to present your fictional life in public.');
        break;
      }
      case 'persona-check': {
        at(player, 'press');
        try { checkPersonaClaim(player, { key: action.key }, now); }
        catch (error) { if (error instanceof PersonaError) throw new GameError(error.message); throw error; }
        player.journal.unshift(player.persona.current.status === 'contradicted'
          ? 'The Chronicle found a contradiction in your fictional claim.'
          : 'The Chronicle found game evidence supporting your claim.');
        break;
      }
      case 'persona-reconcile': {
        at(player, 'cafe');
        try { reconcilePersona(player, { key: action.key, choice: action.choice }, now); }
        catch (error) { if (error instanceof PersonaError) throw new GameError(error.message); throw error; }
        player.journal.unshift(action.choice === 'admit'
          ? 'You admitted the gap between your public image and private reality to Nia.'
          : 'You showed Nia genuine progress and began rebuilding credibility.');
        break;
      }
      case 'publish-story': {
        at(player, 'press');
        const exists = world.storyFeed?.entries.some(entry => entry.id === action.key);
        const previousCount = state.storiesToday;
        try {
          publishStory(world.storyFeed ??= createStoryFeed(), {
            id: action.key, key: action.key, authorId: id, authorName: player.name,
            selection: action.selection, framing: action.framing,
            evidence: action.framing === 'fiction' ? [] : fictionalEvidence(player),
            anonymous: action.anonymous === true,
          }, now);
        } catch (error) {
          if (error instanceof StoryInputError) throw new GameError(error.message);
          throw error;
        }
        if (exists) break;
        getDay(world, state.day).storiesPublished = previousCount + 1;
        recordProgress(player, 'publish-story');
        player.clout = changed(player.clout, 3);
        player.journal.unshift('You published an original fictional story at the Chronicle workshop.');
        break;
      }
      case 'respond-story': {
        try {
          respondToStory(world.storyFeed ??= createStoryFeed(), {
            storyId: action.storyId, actorId: id, key: action.key, type: action.responseType, choice: action.choice,
          }, now);
        } catch (error) {
          if (error instanceof StoryInputError) throw new GameError(error.message);
          throw error;
        }
        player.trust = changed(player.trust, action.responseType === 'advice' ? 2 : 0);
        break;
      }
      case 'story-followup': {
        try {
          addStoryFollowup(world.storyFeed ??= createStoryFeed(), {
            storyId: action.storyId, authorId: id, key: action.key, twist: action.twist,
          }, now);
        } catch (error) {
          if (error instanceof StoryInputError) throw new GameError(error.message);
          throw error;
        }
        player.journal.unshift('You added a twist to a fictional story.');
        break;
      }
      case 'story-start':
      case 'story-evidence':
      case 'story-choice': {
        try {
          if (action.type === 'story-start') startStory(player, world, { storyId: action.storyId, event: action.event, key: action.key }, now);
          if (action.type === 'story-evidence') inspectStoryEvidence(player, { storyId: action.storyId, evidenceId: action.evidenceId, key: action.key }, now);
          if (action.type === 'story-choice') {
            const replayed = player.storyEngine?.requests.some(request => request.key === action.key);
            const result = chooseStory(player, world, { storyId: action.storyId, choiceId: action.choiceId, key: action.key }, now);
            if (result.endingId && !replayed) recordProgress(player, 'story-complete');
          }
        } catch (error) { if (error instanceof StoryEngineError) throw new GameError(error.message); throw error; }
        break;
      }
      case 'role-select':
      case 'role-activity': {
        try {
          if (action.type === 'role-select') selectRole(player, { role: action.role, key: action.key }, now);
          else {
            const replayed = player.roles?.history.some(item => item.key === action.key);
            const result = performRoleActivity(player, world, { role: action.role, response: action.response, key: action.key, actorId: id }, now);
            if (!replayed) {
              player.xp += 5;
              player.journal.unshift(`Completed a ${ROLE_DEFINITIONS[action.role].title} activity: ${result.result}.`);
              recordProgress(player, 'role-activity');
              if (result.role === 'journalist') getDay(world, state.day).routeDispatch = true;
            }
          }
        } catch (error) { if (error instanceof RoleActivityError) throw new GameError(error.message); throw error; }
        break;
      }
      case 'club-create':
      case 'community-init':
      case 'club-join':
      case 'club-leave':
      case 'club-contribute':
      case 'club-propose':
      case 'club-vote':
      case 'club-privacy':
      case 'club-report':
      case 'friend-request':
      case 'friend-answer':
      case 'character-block':
      case 'character-unblock':
      case 'club-invite':
      case 'club-decline':
      case 'club-role':
      case 'club-review':
      case 'club-resolve-report':
      case 'visit-invite':
      case 'visit-answer': {
        try {
          const targetId = action.targetHandle ? resolvePublicHandle(world, action.targetHandle) : null;
          if (action.type === 'community-init') ensureCommunities(world);
          if (action.type === 'club-create') {
            at(player, 'hall');
            createClub(world, id, { topic: action.topic, access: action.access ?? 'open', key: action.key }, now);
          }
          if (action.type === 'club-join') joinClub(world, id, { clubId: action.clubId, key: action.key }, now);
          if (action.type === 'club-leave') leaveClub(world, id, { clubId: action.clubId, key: action.key });
          if (action.type === 'club-contribute') {
            const result = contributeClubGoal(world, id, { clubId: action.clubId, key: action.key }, now);
            if (result.day === state.day) recordProgress(player, 'club-contribute');
          }
          if (action.type === 'club-propose') proposeImprovement(world, id, { clubId: action.clubId, choice: action.choice, key: action.key }, now);
          if (action.type === 'club-vote') voteImprovement(world, id, { clubId: action.clubId, vote: action.vote, key: action.key }, now);
          if (action.type === 'club-privacy') setCommunityPrivacy(world, id, { field: action.field, enabled: action.enabled, key: action.key });
          if (action.type === 'club-report') reportVirtualClub(world, id, { clubId: action.clubId, reason: action.reason, key: action.key }, now);
          if (action.type === 'friend-request') requestFriendship(world, id, { targetId, key: action.key }, now);
          if (action.type === 'friend-answer') answerFriendship(world, id, { invitationId: action.invitationId, accept: action.accept, key: action.key }, now);
          if (action.type === 'character-block') blockCharacter(world, id, { targetId, key: action.key });
          if (action.type === 'character-unblock') unblockCharacter(world, id, { targetId, key: action.key });
          if (action.type === 'club-invite') inviteClub(world, id, { clubId: action.clubId, targetId, key: action.key }, now);
          if (action.type === 'club-decline') declineClubInvite(world, id, { clubId: action.clubId, invitationId: action.invitationId, key: action.key }, now);
          if (action.type === 'club-role') setClubRole(world, id, { clubId: action.clubId, targetId, role: action.role, key: action.key });
          if (action.type === 'club-review') clubReviewQueue(world, id, action.clubId);
          if (action.type === 'club-resolve-report') resolveVirtualReport(world, id, { reportId: action.reportId, resolution: action.resolution, key: action.key });
          if (action.type === 'visit-invite') inviteHomeVisit(world, id, { guestId: targetId, key: action.key }, now);
          if (action.type === 'visit-answer') answerHomeVisit(world, id, { visitId: action.visitId, accept: action.accept, key: action.key }, now);
        } catch (error) { if (error instanceof CommunityError) throw new GameError(error.message); throw error; }
        break;
      }
      case 'enter':
        requireThat(!player.inside && city.some(site => site.id === action.site), 'Use a city entrance.');
        player.inside = action.site;
        break;
      case 'leave':
        requireThat(player.inside, 'You’re already outside.');
        player.inside = null;
        break;
      case 'job': {
        requireThat(['cafe', 'delivery', 'sorting'].includes(action.kind), 'Choose a shift.');
        at(player, action.kind === 'cafe' ? 'cafe' : 'depot');
        requireThat(!player.job && !player.completed.includes(action.kind), 'That shift is unavailable.');
        requireThat(player.needs.energy >= 15 && player.needs.hunger >= 12, 'Rest and eat before taking a shift.');
        player.job = { kind: action.kind, began: now, steps: [], target: target(state.day, action.kind) };
        break;
      }
      case 'cancel':
        player.job = null;
        break;
      case 'work': {
        const job = player.job;
        requireThat(job && now - job.began >= 600, 'Take a moment before working.');
        const community = getDay(world, state.day);
        if (job.kind === 'delivery') {
          at(player, job.target);
          requireThat(now - job.began >= 3000, 'The parcel is still being dispatched.');
          finish(player, community, state.parcelPay);
        } else if (job.kind === 'sorting') {
          at(player, 'depot');
          requireThat(action.item === job.target, 'That parcel goes in a different bin.');
          job.steps.push(action.item);
          if (job.steps.length === 3) finish(player, community, 13);
          else job.target = ['blue', 'amber', 'green'].find(color => !job.steps.includes(color));
        } else {
          at(player, 'cafe');
          const recipe = recipes[dayIndex(state.day) % recipes.length];
          requireThat(action.item === recipe[job.steps.length], 'Check the order before adding an ingredient.');
          job.steps.push(action.item);
          if (job.steps.length === recipe.length) finish(player, community, 16);
        }
        break;
      }
      case 'food':
        at(player, 'market');
        pay(player, -state.foodPrice, 'Market meal');
        player.needs.hunger = changed(player.needs.hunger, 38);
        break;
      case 'rest':
      case 'wash':
      case 'relax':
        at(player, 'home');
        if (action.type === 'rest') player.needs.energy = 100;
        if (action.type === 'wash') player.needs.hygiene = 100;
        if (action.type === 'relax') {
          requireThat(player.chair, 'Bring home a reading chair first.');
          player.needs.happiness = 100;
        }
        break;
      case 'rent':
        at(player, 'home');
        requireThat(!player.rented, 'This apartment is already yours.');
        pay(player, -24, 'Apartment deposit');
        player.rented = true;
        player.journal.unshift('Signed a lease for a brighter apartment at Juniper.');
        break;
      case 'buy': {
        at(player, 'market');
        const catalog = { chair: [16, 'Reading chair'], bike: [35, 'City bike'], showpiece: [22, 'Showpiece jacket rental'] };
        const item = Object.hasOwn(catalog, action.item) ? catalog[action.item] : null;
        requireThat(item && !player[action.item], 'That item is unavailable.');
        pay(player, -item[0], item[1]);
        player[action.item] = true;
        if (action.item === 'showpiece') {
          player.clout += 12;
          player.story = 'attention';
          player.journal.unshift('The gold rental jacket drew a crowd. It costs 28 LifeCoins to renew tomorrow.');
        }
        break;
      }
      case 'visit':
        at(player, 'cafe');
        requireThat(player.spoke !== state.day, 'Nia has gone back to the kitchen for today.');
        player.spoke = state.day;
        player.trust = changed(player.trust, 9);
        player.needs.social = changed(player.needs.social, 25);
        player.needs.happiness = changed(player.needs.happiness, 8);
        player.journal.unshift(player.trust > 25 ? 'Nia saved you a seat by the window.' : 'Nia told you about the old rail loop.');
        break;
      case 'story':
        at(player, 'cafe');
        requireThat(player.story === 'overdue', 'There’s no overdue rental to discuss.');
        requireThat(['return', 'keep'].includes(action.choice), 'Choose a response.');
        player.jacketResolvedDay = state.day;
        if (action.choice === 'return') {
          player.showpiece = false;
          player.clout = Math.max(0, player.clout - 8);
          player.credibility = changed(player.credibility, 12);
          player.trust = changed(player.trust, 12);
          player.story = 'resolved';
          player.journal.unshift('You returned the jacket and told Nia the truth. She thanked you for trusting her.');
        } else {
          player.credibility = changed(player.credibility, -10);
          player.trust = changed(player.trust, -6);
          player.story = 'continued';
          player.journal.unshift('You kept up appearances. Nia stopped bringing up the invoice.');
        }
        recordProgress(player, 'story-complete');
        break;
      case 'route-story': {
        const result = applyRouteStory(player, action.option);
        requireThat(result, 'Visit the relevant desk and check both records first.');
        if (result.publicCorrection) getDay(world, state.day).routeCorrection = true;
        if (action.option !== 'read') {
          recordProgress(player, 'story');
          recordProgress(player, 'story-complete');
        }
        break;
      }
      case 'vote': {
        at(player, 'hall');
        requireThat(['meals', 'transit'].includes(action.choice), 'Choose a city proposal.');
        const day = getDay(world, state.day);
        requireThat(!day.ballot[id], 'You already voted today.');
        day.ballot[id] = action.choice;
        day.votes[action.choice]++;
        player.voted = state.day;
        break;
      }
      case 'bank':
        at(player, 'hall');
        requireThat(Number.isSafeInteger(action.amount) && action.amount >= 1 && action.amount <= 1000, 'Enter a whole amount from 1 to 1,000.');
        if (action.direction === 'save') {
          pay(player, -action.amount, 'Savings deposit');
          player.savings += action.amount;
        } else {
          requireThat(action.direction === 'withdraw' && player.savings >= action.amount, 'Insufficient savings.');
          player.savings -= action.amount;
          pay(player, action.amount, 'Savings withdrawal');
        }
        break;
      case 'loan-open':
      case 'loan-repay': {
        at(player, 'hall');
        const post = (amount, label) => pay(player, amount, label);
        try {
          if (action.type === 'loan-open') openLoan(player, action.principal, state.day, post);
          else repayLoan(player, action, post);
        } catch (error) {
          if (error instanceof LoanError) throw new GameError(error.message);
          throw error;
        }
        break;
      }
      default:
        throw new GameError('Unknown activity.');
    }
  }
  if (!['work', 'publish-story', 'role-activity', 'club-contribute'].includes(action.type)) recordProgress(player, action.type);
  registerCommunityHandle(world, id);
  player.journal = player.journal.slice(0, 20);
  player.requests = [...player.requests.slice(-127), { key: action.key, at: now }];
  return snapshot(world, id, now);
}

export function erase(world, id, now = Date.now()) {
  requireThat(id, 'Sign in before deleting your save.');
  delete world.players[id];
  eraseCommunityPlayer(world, id);
  if (world.storyFeed?.entries) {
    world.storyFeed.entries = world.storyFeed.entries.filter(entry => entry.authorId !== id);
    for (const entry of world.storyFeed.entries) entry.responses = entry.responses.filter(response => response.actorId !== id);
  }
  for (const [date, day] of Object.entries(world.days)) {
    const vote = day.ballot[id];
    if (!vote) continue;
    delete day.ballot[id];
    if (date === dailyKey(now)) day.votes[vote]--;
  }
}

export function rollCity(world, now) {
  const today = dailyKey(now);
  processStoryEffects(world, now);
  getDay(world, today);
  for (const [day, data] of Object.entries(world.days)) {
    if (day < today) data.ballot = {};
    if (dayIndex(today) - dayIndex(day) > 31) delete world.days[day];
  }
}
