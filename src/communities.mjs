import { randomUUID } from 'node:crypto';
import { CLUB_TOPICS, IMPROVEMENTS, REPORT_REASONS } from './community-catalog.mjs';
export { CLUB_TOPICS, IMPROVEMENTS, REPORT_REASONS } from './community-catalog.mjs';

// These are virtual Plotfolk clubs. None of these functions calls Reddit APIs,
// creates a subreddit, or grants real moderation permissions.
const GOAL_KINDS = ['cafe', 'delivery', 'story', 'investigation'];
const MAX_CLUBS = 12;
const MAX_MEMBERS = 12;
const MAX_REQUESTS = 100;
const MAX_REPORTS = 100;
const MAX_ACTIONS = 512;
const CLUB_INVITE_LIFETIME = 7 * 86_400_000;
const day = now => new Date(now).toISOString().slice(0, 10);
const previousDay = now => day(now - 86_400_000);
const numberDay = value => Math.floor(Date.parse(value) / 86_400_000);
const validKey = value => typeof value === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(value);
const validNow = now => Number.isFinite(now) && now >= 0;
const bounded = value => Math.max(0, Math.min(100, value));
const hasOwn = (object, key) => Object.hasOwn(object, key);

export class CommunityError extends Error {}
const requireThat = (condition, message) => { if (!condition) throw new CommunityError(message); };

function requirePlayer(world, id) {
  requireThat(typeof id === 'string' && world?.players && hasOwn(world.players, id), 'Create a character first.');
  return world.players[id];
}

export function ensureCommunities(world) {
  requireThat(world && typeof world === 'object', 'Community world is unavailable.');
  if (world.communities === undefined) world.communities = {
    clubs: [], friendRequests: [], friends: [], visits: [], reports: [],
    blocks: {}, privacy: {}, handles: {}, actions: [],
  };
  const state = world.communities;
  requireThat(state && typeof state === 'object' && Array.isArray(state.clubs) &&
    Array.isArray(state.friendRequests) && Array.isArray(state.friends) && Array.isArray(state.visits) &&
    Array.isArray(state.reports) && Array.isArray(state.actions) &&
    state.blocks && typeof state.blocks === 'object' && state.privacy && typeof state.privacy === 'object' &&
    state.handles && typeof state.handles === 'object', 'Community save is unavailable.');
  return state;
}

function settings(state, id) {
  return state.privacy[id] ??= {
    friendInvites: true, clubInvites: true, discoverable: false,
    homeInvites: false, shareExperience: false,
  };
}

function handle(state, id) { return state.handles[id] ??= randomUUID(); }
export function registerCommunityHandle(world, id) {
  requirePlayer(world, id);
  return handle(ensureCommunities(world), id);
}
export function resolvePublicHandle(world, opaqueHandle) {
  const state = ensureCommunities(world);
  return Object.entries(state.handles).find(([, value]) => value === opaqueHandle)?.[0] ?? null;
}

function replay(state, actorId, key, signature) {
  requireThat(validKey(key), 'Invalid community request.');
  const existing = state.actions.find(action => action.actorId === actorId && action.key === key);
  if (!existing) return null;
  requireThat(existing.signature === signature, 'That request key was already used.');
  return existing.result;
}
function record(state, actorId, key, signature, result) {
  state.actions.unshift({ actorId, key, signature, result: structuredClone(result) });
  state.actions.length = Math.min(state.actions.length, MAX_ACTIONS);
  return result;
}
function actorAction(world, actorId, key, signature, fn) {
  requirePlayer(world, actorId);
  const state = ensureCommunities(world);
  const prior = replay(state, actorId, key, signature);
  if (prior) return structuredClone(prior);
  const result = fn(state);
  return record(state, actorId, key, signature, result);
}

export function isBlocked(world, a, b) {
  const state = ensureCommunities(world);
  return Boolean(state.blocks[a]?.includes(b) || state.blocks[b]?.includes(a));
}
function connected(state, a, b) {
  return state.friends.some(pair => pair.includes(a) && pair.includes(b));
}
function canContact(world, state, a, b) {
  requirePlayer(world, b);
  requireThat(a !== b, 'Choose another character.');
  requireThat(!isBlocked(world, a, b), 'This character is unavailable for invitations.');
}

function pendingClubInvite(invite, now) {
  return invite.status === 'pending' && now - invite.at < CLUB_INVITE_LIFETIME;
}

export function setCommunityPrivacy(world, actorId, { field, enabled, key }) {
  return actorAction(world, actorId, key, `privacy:${field}:${enabled}`, state => {
    requireThat(['friendInvites', 'clubInvites', 'discoverable', 'homeInvites', 'shareExperience'].includes(field) &&
      typeof enabled === 'boolean', 'Choose a supported privacy setting.');
    settings(state, actorId)[field] = enabled;
    return { field, enabled };
  });
}

export function blockCharacter(world, actorId, { targetId, key }) {
  return actorAction(world, actorId, key, `block:${targetId}`, state => {
    requirePlayer(world, targetId);
    requireThat(actorId !== targetId, 'You cannot block yourself.');
    const blocked = state.blocks[actorId] ??= [];
    if (!blocked.includes(targetId)) blocked.push(targetId);
    state.friends = state.friends.filter(pair => !(pair.includes(actorId) && pair.includes(targetId)));
    state.friendRequests = state.friendRequests.filter(request => ![request.from, request.to].includes(actorId) ||
      ![request.from, request.to].includes(targetId));
    for (const club of state.clubs) club.invites = club.invites.filter(invite =>
      ![invite.from, invite.to].includes(actorId) || ![invite.from, invite.to].includes(targetId));
    state.visits = state.visits.filter(visit => !(visit.host === actorId && visit.guest === targetId) &&
      !(visit.host === targetId && visit.guest === actorId));
    return { blocked: true };
  });
}

export function unblockCharacter(world, actorId, { targetId, key }) {
  return actorAction(world, actorId, key, `unblock:${targetId}`, state => {
    requirePlayer(world, targetId);
    state.blocks[actorId] = (state.blocks[actorId] ?? []).filter(id => id !== targetId);
    return { blocked: false };
  });
}

export function requestFriendship(world, actorId, { targetId, key }, now) {
  return actorAction(world, actorId, key, `friend-request:${targetId}`, state => {
    requireThat(validNow(now), 'Invalid request time.');
    canContact(world, state, actorId, targetId);
    requireThat(settings(state, targetId).friendInvites, 'This character is not receiving friend invitations.');
    requireThat(!connected(state, actorId, targetId), 'You are already friends.');
    requireThat(!state.friendRequests.some(request => request.status === 'pending' &&
      [request.from, request.to].includes(actorId) && [request.from, request.to].includes(targetId)),
    'A friendship invitation is already pending.');
    requireThat(state.friendRequests.length < MAX_REQUESTS, 'The invitation queue is full.');
    const invitation = { id: key, from: actorId, to: targetId, status: 'pending', at: now };
    state.friendRequests.push(invitation);
    return { invitationId: invitation.id, status: 'pending' };
  });
}

export function answerFriendship(world, actorId, { invitationId, accept, key }, now) {
  return actorAction(world, actorId, key, `friend-answer:${invitationId}:${accept}`, state => {
    requireThat(validNow(now) && typeof accept === 'boolean', 'Invalid friendship response.');
    const invitation = state.friendRequests.find(item => item.id === invitationId);
    requireThat(invitation?.to === actorId && invitation.status === 'pending', 'This invitation is unavailable.');
    canContact(world, state, actorId, invitation.from);
    invitation.status = accept ? 'accepted' : 'declined';
    if (accept && !connected(state, actorId, invitation.from)) state.friends.push([invitation.from, actorId]);
    return { invitationId, status: invitation.status };
  });
}

function clubFor(state, clubId) {
  const club = state.clubs.find(item => item.id === clubId);
  requireThat(club, 'That virtual community is unavailable.');
  return club;
}
function membership(club, actorId) { return club.members.find(member => member.id === actorId); }
function requireMember(club, actorId) {
  const member = membership(club, actorId);
  requireThat(member, 'Join this virtual community first.');
  return member;
}

export function createClub(world, actorId, { topic, access = 'open', key }, now) {
  return actorAction(world, actorId, key, `create-club:${topic}:${access}`, state => {
    requireThat(validNow(now) && hasOwn(CLUB_TOPICS, topic) && ['open', 'invite'].includes(access),
      'Choose a supported virtual community.');
    requireThat(state.clubs.length < MAX_CLUBS, 'The virtual community directory is full.');
    requireThat(!state.clubs.some(club => club.topic === topic), 'That interest community already exists.');
    const club = { id: key, topic, access, reputation: 0, members: [{ id: actorId, role: 'organizer', joined: now }],
      invites: [], days: {}, createdAt: now };
    state.clubs.push(club);
    return { clubId: club.id, topic, role: 'organizer' };
  });
}

export function joinClub(world, actorId, { clubId, key }, now) {
  return actorAction(world, actorId, key, `join-club:${clubId}`, state => {
    requireThat(validNow(now), 'Invalid join time.');
    const club = clubFor(state, clubId);
    requireThat(!membership(club, actorId), 'You already belong to this community.');
    requireThat(club.members.length < MAX_MEMBERS, 'This community is full.');
    const invite = settings(state, actorId).clubInvites && club.invites.find(item => item.to === actorId &&
      pendingClubInvite(item, now) && membership(club, item.from) && !isBlocked(world, actorId, item.from));
    requireThat(club.access === 'open' || invite, 'An invitation is required.');
    if (invite) {
      canContact(world, state, actorId, invite.from);
      invite.status = 'accepted';
    }
    club.members.push({ id: actorId, role: 'member', joined: now });
    return { clubId, topic: club.topic, role: 'member' };
  });
}

export function leaveClub(world, actorId, { clubId, key }) {
  return actorAction(world, actorId, key, `leave-club:${clubId}`, state => {
    const club = clubFor(state, clubId);
    const member = requireMember(club, actorId);
    requireThat(member.role !== 'organizer' || club.members.length === 1,
      'Assign a new organizer before leaving this community.');
    if (member.role === 'organizer') {
      state.clubs = state.clubs.filter(item => item.id !== clubId);
      return { clubId, closed: true };
    }
    club.members = club.members.filter(item => item.id !== actorId);
    return { clubId, closed: false };
  });
}

export function setClubRole(world, actorId, { clubId, targetId, role, key }) {
  return actorAction(world, actorId, key, `club-role:${clubId}:${targetId}:${role}`, state => {
    const club = clubFor(state, clubId);
    requireThat(requireMember(club, actorId).role === 'organizer', 'Only the virtual organizer may assign club roles.');
    const target = requireMember(club, targetId);
    requireThat(actorId !== targetId && !isBlocked(world, actorId, targetId) &&
      ['member', 'steward', 'organizer'].includes(role), 'Choose a valid role change.');
    if (role === 'organizer') club.members.find(member => member.id === actorId).role = 'steward';
    target.role = role;
    return { clubId, role, targetHandle: handle(state, targetId) };
  });
}

export function inviteClub(world, actorId, { clubId, targetId, key }, now) {
  return actorAction(world, actorId, key, `club-invite:${clubId}:${targetId}`, state => {
    requireThat(validNow(now), 'Invalid invitation time.');
    const club = clubFor(state, clubId);
    requireThat(['organizer', 'steward'].includes(requireMember(club, actorId).role),
      'Only club organizers and stewards may invite members.');
    canContact(world, state, actorId, targetId);
    requireThat(settings(state, targetId).discoverable || connected(state, actorId, targetId), 'This character is not available to invite.');
    requireThat(settings(state, targetId).clubInvites, 'This character is not receiving club invitations.');
    requireThat(!membership(club, targetId), 'That character already belongs to this community.');
    club.invites = club.invites.filter(invite => pendingClubInvite(invite, now));
    requireThat(!club.invites.some(invite => invite.to === targetId),
      'An invitation is already pending.');
    requireThat(club.invites.length < MAX_REQUESTS, 'The club invitation queue is full.');
    club.invites.push({ id: key, from: actorId, to: targetId, status: 'pending', at: now });
    return { clubId, invitationId: key, status: 'pending' };
  });
}

export function declineClubInvite(world, actorId, { clubId, invitationId, key }, now) {
  return actorAction(world, actorId, key, `club-decline:${clubId}:${invitationId}`, state => {
    const club = clubFor(state, clubId);
    const invite = club.invites.find(item => item.id === invitationId && item.to === actorId);
    requireThat(invite && pendingClubInvite(invite, now), 'This club invitation is unavailable.');
    invite.status = 'declined';
    return { clubId, status: invite.status };
  });
}

function dailyRecord(club, today) {
  return club.days[today] ??= { contributions: [], proposal: null, completed: false };
}
function activePolicy(club, now) {
  const yesterday = club.days[previousDay(now)]?.proposal;
  if (!yesterday) return null;
  const votes = Object.values(yesterday.votes);
  return votes.filter(vote => vote === 'support').length > votes.filter(vote => vote === 'oppose').length
    ? yesterday.choice : null;
}

export function clubDailyState(world, clubId, now) {
  requireThat(validNow(now), 'Invalid community day.');
  const club = clubFor(ensureCommunities(world), clubId);
  const today = day(now);
  const record = club.days[today];
  return { day: today, policy: activePolicy(club, now), goal: GOAL_KINDS[numberDay(today) % GOAL_KINDS.length],
    target: 2, progress: record?.contributions.length ?? 0, complete: record?.completed ?? false,
    proposal: record?.proposal && { choice: record.proposal.choice,
      support: Object.values(record.proposal.votes).filter(vote => vote === 'support').length,
      oppose: Object.values(record.proposal.votes).filter(vote => vote === 'oppose').length } };
}

function eligibleProof(world, actorId, kind, today) {
  const player = world.players[actorId];
  if (kind === 'cafe' || kind === 'delivery') return player.day === today && player.completed?.includes(kind)
    ? `${kind}:${actorId}:${today}` : null;
  if (kind === 'story') return world.storyFeed?.entries?.find(entry => entry.authorId === actorId && entry.day === today)
    ? `story:${actorId}:${today}` : null;
  if (kind === 'investigation') return player.routeStory?.stage === 'sent'
    ? `route:${actorId}:${player.routeStory.began}` : null;
  return null;
}

export function contributeClubGoal(world, actorId, { clubId, key }, now) {
  return actorAction(world, actorId, key, `club-contribute:${clubId}`, state => {
    requireThat(validNow(now), 'Invalid contribution time.');
    const club = clubFor(state, clubId);
    requireMember(club, actorId);
    const today = day(now);
    const summary = clubDailyState(world, clubId, now);
    const recordToday = dailyRecord(club, today);
    requireThat(!recordToday.completed, 'This shared goal is complete.');
    requireThat(!recordToday.contributions.some(item => item.actorId === actorId), 'You already contributed today.');
    const proof = eligibleProof(world, actorId, summary.goal, today);
    requireThat(proof, 'Complete the matching fictional activity before contributing.');
    requireThat(!Object.values(club.days).some(record => record.contributions.some(item => item.proof === proof)),
      'That fictional activity has already contributed.');
    recordToday.contributions.push({ actorId, proof, at: now });
    const player = world.players[actorId];
    player.connections = bounded((player.connections ?? 0) + 1);
    if (summary.policy === 'research') player.knowledge = bounded((player.knowledge ?? 0) + 2);
    if (summary.policy === 'studio') player.creativity = bounded((player.creativity ?? 0) + 2);
    if (recordToday.contributions.length >= summary.target) {
      recordToday.completed = true;
      club.reputation = bounded(club.reputation + 5);
    }
    return { clubId, goal: summary.goal, day: today, progress: recordToday.contributions.length,
      complete: recordToday.completed, policy: summary.policy };
  });
}

export function proposeImprovement(world, actorId, { clubId, choice, key }, now) {
  return actorAction(world, actorId, key, `club-proposal:${clubId}:${choice}`, state => {
    requireThat(validNow(now) && hasOwn(IMPROVEMENTS, choice), 'Choose a supported community improvement.');
    const club = clubFor(state, clubId);
    requireThat(['organizer', 'steward'].includes(requireMember(club, actorId).role),
      'Only organizers and stewards may propose a community improvement.');
    const recordToday = dailyRecord(club, day(now));
    requireThat(!recordToday.proposal, 'This community already has a proposal today.');
    recordToday.proposal = { choice, proposer: actorId, votes: {} };
    return { clubId, choice, day: day(now) };
  });
}

export function voteImprovement(world, actorId, { clubId, vote, key }, now) {
  return actorAction(world, actorId, key, `club-vote:${clubId}:${vote}`, state => {
    requireThat(validNow(now) && ['support', 'oppose'].includes(vote), 'Choose a supported virtual ballot.');
    const club = clubFor(state, clubId);
    requireMember(club, actorId);
    const proposal = dailyRecord(club, day(now)).proposal;
    requireThat(proposal, 'There is no virtual community proposal today.');
    requireThat(!hasOwn(proposal.votes, actorId), 'You already voted on this proposal.');
    proposal.votes[actorId] = vote;
    return { clubId, vote, day: day(now) };
  });
}

export function inviteHomeVisit(world, actorId, { guestId, key }, now) {
  return actorAction(world, actorId, key, `home-invite:${guestId}`, state => {
    requireThat(validNow(now), 'Invalid home visit time.');
    canContact(world, state, actorId, guestId);
    requireThat(settings(state, actorId).homeInvites && connected(state, actorId, guestId),
      'Enable home visits and become friends before inviting a guest.');
    requireThat(!state.visits.some(visit => visit.host === actorId && visit.guest === guestId && visit.day === day(now) &&
      ['pending', 'accepted'].includes(visit.status)), 'A visit invitation already exists today.');
    const visit = { id: key, host: actorId, guest: guestId, status: 'pending', day: day(now) };
    state.visits.push(visit);
    state.visits.length = Math.min(state.visits.length, MAX_REQUESTS);
    return { visitId: key, status: 'pending' };
  });
}

export function answerHomeVisit(world, actorId, { visitId, accept, key }, now) {
  return actorAction(world, actorId, key, `home-answer:${visitId}:${accept}`, state => {
    requireThat(validNow(now) && typeof accept === 'boolean', 'Invalid visit response.');
    const visit = state.visits.find(item => item.id === visitId);
    requireThat(visit?.guest === actorId && visit.day === day(now) && visit.status === 'pending',
      'This visit invitation is unavailable.');
    canContact(world, state, actorId, visit.host);
    visit.status = accept ? 'accepted' : 'declined';
    return { visitId, status: visit.status };
  });
}

export function canVisitHome(world, guestId, hostId, now) {
  if (!validNow(now) || !world?.players?.[guestId] || !world?.players?.[hostId] || isBlocked(world, guestId, hostId)) return false;
  const state = ensureCommunities(world);
  return Boolean(settings(state, hostId).homeInvites && connected(state, guestId, hostId) &&
    state.visits.some(visit => visit.guest === guestId && visit.host === hostId &&
      visit.day === day(now) && visit.status === 'accepted'));
}

export function reportVirtualClub(world, actorId, { clubId, reason, key }, now) {
  return actorAction(world, actorId, key, `club-report:${clubId}:${reason}`, state => {
    requireThat(validNow(now) && hasOwn(REPORT_REASONS, reason), 'Choose a supported report reason.');
    clubFor(state, clubId);
    requireThat(state.reports.length < MAX_REPORTS, 'The report queue is full.');
    state.reports.push({ id: key, actorId, clubId, reason, at: now, status: 'pending' });
    return { reportId: key, status: 'pending' };
  });
}

export function clubReviewQueue(world, actorId, clubId) {
  requirePlayer(world, actorId);
  const club = clubFor(ensureCommunities(world), clubId);
  requireThat(['organizer', 'steward'].includes(requireMember(club, actorId).role),
    'Only virtual club organizers and stewards may review these reports.');
  return world.communities.reports.filter(report => report.clubId === clubId && report.status === 'pending')
    .map(report => ({ id: report.id, reason: report.reason, at: report.at }));
}

export function resolveVirtualReport(world, actorId, { reportId, resolution, key }) {
  return actorAction(world, actorId, key, `report-resolution:${reportId}:${resolution}`, state => {
    requireThat(['reviewed', 'dismissed'].includes(resolution), 'Choose a supported report result.');
    const report = state.reports.find(item => item.id === reportId);
    requireThat(report?.status === 'pending', 'That virtual report is unavailable.');
    const club = clubFor(state, report.clubId);
    requireThat(['organizer', 'steward'].includes(requireMember(club, actorId).role),
      'Only virtual club organizers and stewards may review this report.');
    report.status = resolution;
    return { reportId, status: resolution };
  });
}

export function communityView(world, viewerId, now) {
  const viewer = requirePlayer(world, viewerId);
  requireThat(validNow(now), 'Invalid community view time.');
  const state = ensureCommunities(world);
  const ownSettings = { ...settings(state, viewerId) };
  const clubs = state.clubs.map(club => {
    const member = membership(club, viewerId);
    const canManage = ['organizer', 'steward'].includes(member?.role);
    return {
      id: club.id, topic: club.topic, title: CLUB_TOPICS[club.topic], access: club.access,
      memberCount: club.members.length, reputation: club.reputation, myRole: member?.role ?? null,
      goal: clubDailyState(world, club.id, now),
      reports: canManage
        ? state.reports.filter(report => report.clubId === club.id && report.status === 'pending')
          .map(report => ({ id: report.id, reason: report.reason, at: report.at })) : [],
      members: member ? club.members.filter(item => item.id === viewerId ||
        ((settings(state, item.id).discoverable || connected(state, viewerId, item.id)) && !isBlocked(world, viewerId, item.id)))
        .map(item => ({ handle: handle(state, item.id), name: world.players[item.id]?.name ?? 'Fictional neighbor', role: item.role })) : [],
      inviteCandidates: canManage ? Object.keys(world.players).filter(id => id !== viewerId &&
        settings(state, id).clubInvites && (settings(state, id).discoverable || connected(state, viewerId, id)) &&
        !isBlocked(world, viewerId, id) && !membership(club, id) &&
        !club.invites.some(invite => invite.to === id && pendingClubInvite(invite, now)))
        .slice(0, 24).map(id => ({ handle: handle(state, id), name: world.players[id].name })) : [],
    };
  });
  const friendInvites = state.friendRequests.filter(request => request.to === viewerId && request.status === 'pending' &&
    !isBlocked(world, viewerId, request.from)).map(request => ({
    id: request.id, from: world.players[request.from]?.name ?? 'Fictional neighbor',
  }));
  const clubInvites = ownSettings.clubInvites ? state.clubs.flatMap(club => club.invites.filter(invite =>
    invite.to === viewerId && pendingClubInvite(invite, now) && membership(club, invite.from) &&
    !isBlocked(world, viewerId, invite.from)).map(invite => ({ id: invite.id, clubId: club.id, topic: club.topic }))) : [];
  const friends = state.friends.filter(pair => pair.includes(viewerId)).map(pair => pair.find(id => id !== viewerId))
    .filter(id => world.players[id] && !isBlocked(world, viewerId, id)).map(id => ({
      handle: handle(state, id), name: world.players[id].name,
    }));
  const directory = Object.keys(world.players).filter(id => id !== viewerId &&
    settings(state, id).discoverable && !isBlocked(world, viewerId, id)).slice(0, 24)
    .map(id => ({ handle: handle(state, id), name: world.players[id].name }));
  const blocked = (state.blocks[viewerId] ?? []).filter(id => world.players[id])
    .map(id => ({ handle: handle(state, id), name: world.players[id].name }));
  const visitInvites = state.visits.filter(visit => visit.guest === viewerId && visit.day === day(now) &&
    visit.status === 'pending' && !isBlocked(world, viewerId, visit.host)).map(visit => ({
    id: visit.id, host: world.players[visit.host]?.name ?? 'Fictional neighbor',
  }));
  return { clubs, friendInvites, clubInvites, friends, directory, blocked, visitInvites,
    privacy: ownSettings, myHandle: handle(state, viewerId),
    connections: bounded(viewer.connections ?? 0) };
}

// Called when a player deletes their save; remove invitations, membership,
// reports and links without affecting other players' saves or existing votes.
export function eraseCommunityPlayer(world, actorId) {
  const state = ensureCommunities(world);
  state.friendRequests = state.friendRequests.filter(request => request.from !== actorId && request.to !== actorId);
  state.friends = state.friends.filter(pair => !pair.includes(actorId));
  state.visits = state.visits.filter(visit => visit.host !== actorId && visit.guest !== actorId);
  state.reports = state.reports.filter(report => report.actorId !== actorId);
  state.actions = state.actions.filter(action => action.actorId !== actorId);
  delete state.blocks[actorId];
  for (const blocked of Object.values(state.blocks)) {
    const index = blocked.indexOf(actorId);
    if (index >= 0) blocked.splice(index, 1);
  }
  delete state.privacy[actorId];
  delete state.handles[actorId];
  for (const club of state.clubs) {
    club.invites = club.invites.filter(invite => invite.from !== actorId && invite.to !== actorId);
    club.members = club.members.filter(member => member.id !== actorId);
    for (const record of Object.values(club.days)) {
      if (record.proposal) delete record.proposal.votes[actorId];
    }
    if (!club.members.some(member => member.role === 'organizer') && club.members.length) club.members[0].role = 'organizer';
  }
  state.clubs = state.clubs.filter(club => club.members.length > 0);
}
