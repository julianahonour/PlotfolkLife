import { city, backgrounds, names, surnames, fictionalName, skins, outfits, outfitLabels, hairstyles,
  faceStyles, accessories, cityPinXp, aspirations, recipes, dayIndex } from './map.mjs';
import { routeStoryActions, routeStoryHint } from './stories.mjs';
import { buildScene } from './scene.mjs';
import { createNativeRenderer } from './native.mjs';
import { createCompatibilityRenderer } from './compat.mjs';
import { applyBrand, brand } from './brand.mjs';
import { createPresenceClient } from './presence-client.mjs';
import { createQualityController } from './quality.mjs';
import { canWalk, createControls, walkingRoute } from './controls.mjs';
import { STORY_PARTS, STORY_FRAMINGS, STORY_RESPONSES, composeStory } from './fake-stories.mjs';
import { PERSONA_CLAIMS, PERSONA_FRAMINGS } from './fake-life.mjs';
import { STORY_DEFINITIONS } from './story-manifest.mjs';
import { ROLE_DEFINITIONS } from './role-activities.mjs';
import { CLUB_TOPICS, IMPROVEMENTS, REPORT_REASONS } from './community-catalog.mjs';
import { LOAN_TERMS, LOAN_DAYS, LOAN_COOLDOWN_DAYS } from './loans.mjs';
import { neighborhoodAt } from './neighbors.mjs';

applyBrand(document);

const $ = selector => document.querySelector(selector);
const dialog = $('#panel');
let canvas = $('#world');
const sceneLabels = $('#world-labels');
const board = $('#map');
const mapDot = document.createElement('span');
mapDot.className = 'map-dot';
mapDot.setAttribute('aria-hidden', 'true');
const touchControls = matchMedia('(any-pointer: coarse)');
let graphicsPreference = 'auto';
let liveNeighbors = true;
try {
  graphicsPreference = localStorage.getItem('plotfolk.graphics') ?? 'auto';
  liveNeighbors = localStorage.getItem('plotfolk.neighbors') !== 'off';
} catch {}
const quality = createQualityController({ touch: touchControls.matches, initial: graphicsPreference });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motion = { x: 0, z: 3.2, orbit: 0, angle: 0, zoom: 1, moving: false, reducedMotion: reducedMotion.matches };
let data;
let scene;
let render;
let revision = 0;
let busy = false;
let noticeTimer;
let outsideEntrance;
let venue;
let threeModule;

const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
const presence = local ? null : createPresenceClient({
  getPosition: () => render ? { x: motion.x, z: motion.z, angle: motion.angle } : null,
});
function refreshPresence() {
  const player = data?.player;
  if (!presence) return;
  if (!player || !liveNeighbors || document.hidden) presence.stop();
  else presence.start(player.inside ?? 'street');
}

if (!local || import.meta.env?.DEV || import.meta.env?.PROD) threeModule = import('./three.mjs').catch(() => null);

function message(text) {
  const notice = $('#notice');
  notice.textContent = text;
  clearTimeout(noticeTimer);
  if (text) noticeTimer = setTimeout(() => notice.textContent = '', 4700);
}

async function api(path, options) {
  const response = await fetch(path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The city is unavailable.');
  return result;
}

function node(tag, text) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  return element;
}

function button(label, click) {
  const element = node('button', label);
  element.type = 'button';
  element.addEventListener('click', click);
  return element;
}

function open(title, fill) {
  controls.clear();
  $('#panel-title').textContent = title;
  const body = $('#panel-body');
  body.replaceChildren();
  fill(body);
  if (!dialog.open) dialog.showModal();
  else dialog.scrollTop = 0;
}

function close() {
  dialog.close();
  venue = null;
}

function context() {
  if (!data?.player) return null;
  const current = data.player.inside;
  if (!current) {
    return city.find(site => Math.hypot(site.x - motion.x, site.z + 3.25 - motion.z) < 1.75)
      ?? null;
  }
  if (Math.hypot(motion.x, motion.z - 5.6) < 1.6) return { id: 'exit', name: 'Street' };
  if (current === 'home') {
    if (Math.hypot(motion.x + 5.35, motion.z - 2.25) < 1.65) return { id: 'wardrobe', name: 'Wardrobe mirror' };
    if (Math.hypot(motion.x + 3.6, motion.z + 2) < 2.45) return { id: 'bed', name: 'Bed' };
    if (Math.hypot(motion.x - 3.7, motion.z + 2) < 1.9) return { id: 'wash', name: 'Wash station' };
    if (data.player.chair && Math.hypot(motion.x - 3.5, motion.z - .3) < 1.45) return { id: 'chair', name: 'Reading chair' };
    if (Math.hypot(motion.x, motion.z - .2) < 1.65) return { id: 'lease', name: 'Lease desk' };
    return null;
  }
  if (Math.abs(motion.x) < 2.8 && motion.z > -2 && motion.z < .65) {
    return { id: current, name: city.find(site => site.id === current).object };
  }
  const nearby = motion.npcs?.find(npc => Math.hypot(motion.x - npc.x, motion.z - npc.z) < 1.6);
  if (nearby) return { id: nearby.id, name: nearby.appearance.name, npcId: nearby.npcId };
  return null;
}

async function transact(type, details = {}, success = '') {
  if (busy) return false;
  busy = true;
  const pendingButtons = [...$('#panel-body').querySelectorAll('button')];
  for (const button of pendingButtons) button.disabled = true;
  if (dialog.open) dialog.setAttribute('aria-busy', 'true');
  const before = data?.player;
  try {
    data = await api('/api/action', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type, key: crypto.randomUUID(), ...details }),
    });
    if (!before || before.inside !== data.player.inside) {
      controls.clear();
      if (data.player.inside) {
        outsideEntrance = city.find(site => site.id === data.player.inside);
        Object.assign(motion, { x: 0, z: 3.2, orbit: 0 });
      } else if (outsideEntrance) {
        Object.assign(motion, { x: outsideEntrance.x, z: outsideEntrance.z + 3.7, orbit: 0 });
      }
    }
    if (!before || ['buy', 'rent', 'story', 'enter', 'leave', 'role-activity', 'club-contribute', 'wardrobe'].includes(type)) refreshScene();
    updateHud();
    refreshPresence();
    if (before?.job && !data.player.job && type === 'work') success = 'Shift complete. Your wages are in your wallet.';
    message(success);
    // The server action has committed. Clear the guard before rebuilding the
    // venue so freshly rendered buttons cannot be clicked while still busy.
    busy = false;
    if (venue) showVenue(venue);
    return true;
  } catch (error) {
    message(error.message);
    if (dialog.open) {
      const errorLine = node('p', error.message);
      errorLine.setAttribute('role', 'alert');
      errorLine.className = 'error';
      $('#panel-body .error')?.remove();
      $('#panel-body').prepend(errorLine);
    }
    return false;
  } finally {
    busy = false;
    for (const button of pendingButtons) if (button.isConnected) button.disabled = false;
    dialog.removeAttribute('aria-busy');
  }
}

function updateHud() {
  const player = data.player;
  $('#place').textContent = city.find(site => site.id === player.inside)?.name ?? 'Juniper Square';
  $('#character').textContent = player.name + ' / ' + player.background;
  $('#balance').textContent = player.cash + ' LC';
  $('#needs').replaceChildren(...Object.entries(player.needs).map(([need, value]) => {
    const label = node('label', need);
    const meter = document.createElement('meter');
    meter.max = 100;
    meter.value = value;
    meter.low = 30;
    meter.title = String(value);
    label.append(meter);
    return label;
  }));
  board.hidden = Boolean(player.inside);
}

function resetCanvas() {
  const fresh = canvas.cloneNode(false);
  canvas.replaceWith(fresh);
  canvas = fresh;
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (event.currentTarget === canvas && render) refreshScene(true);
  });
  controls.bindCamera(canvas);
}

async function refreshScene(forceCompatibility = false) {
  const current = ++revision;
  const player = data.player;
  scene = buildScene(player);
  const previous = render;
  render = null;
  previous?.dispose(!forceCompatibility);
  quality.resetSample();
  const three = !forceCompatibility && await threeModule;
  if (current !== revision) return;
  resetCanvas();
  if (three) {
    try { render = three.createRenderer(canvas, scene, player); canvas.dataset.renderer = 'three'; }
    catch { resetCanvas(); }
  }
  if (!render && !forceCompatibility) {
    try { render = createNativeRenderer(canvas, scene, player); canvas.dataset.renderer = 'native'; }
    catch { resetCanvas(); }
  }
  if (!render) {
    render = createCompatibilityRenderer(canvas, scene, player);
    canvas.dataset.renderer = 'compatibility';
    $('#mode').textContent = 'Compatibility view';
  }
  $('#mode').hidden = canvas.dataset.renderer !== 'compatibility';
  sceneLabels.replaceChildren(...scene.labels.map(label => node('span', label.label)));
}

function showVenue(id) {
  if (id === 'wardrobe') { openWardrobe(); return; }
  venue = id;
  const player = data.player;
  const today = data.city;
  const job = player.job;
  const title = ({ bed: 'Bed', wash: 'Wash station', chair: 'Reading chair', lease: 'Juniper Apartments' })[id]
    ?? city.find(site => site.id === id).name;
  open(title, body => {
    const add = (label, type, args, success, ready = true) => {
      const control = button(label, () => transact(type, args, success));
      control.disabled = !ready;
      body.append(control);
    };
    const paragraph = text => body.append(node('p', text));
    const district = city.find(site => site.id === id)?.district;
    if (district) paragraph(`${district} · Fictional city location`);
    if (job?.kind === 'delivery' && job.target === id) add('Hand over the parcel', 'work');
    if (id === 'cafe') {
      if (job?.kind === 'cafe') {
        const recipe = recipes[dayIndex(today.day) % recipes.length];
        paragraph('Today’s order: ' + recipe.join(' → '));
        paragraph('Ingredients added: ' + (job.steps.join(', ') || 'none'));
        const ready = Date.now() - job.began >= 600;
        if (!ready) paragraph('The counter is getting ready. Add ingredients when the order is ready.');
        for (const item of ['bread', 'cheese', 'tomato']) add(item, 'work', { item }, undefined, ready);
        if (!ready) setTimeout(() => {
          if (venue === 'cafe' && dialog.open && data.player.job?.began === job.began) showVenue('cafe');
        }, Math.max(100, 610 - (Date.now() - job.began)));
      } else if (!job && !player.completed.includes('cafe')) add('Take café shift · 16 LC', 'job', { kind: 'cafe' });
      if (player.spoke !== today.day) add('Talk to Nia', 'visit', {}, 'Spent time with Nia.');
      if (player.story === 'overdue') {
        paragraph('The gold jacket renewal is overdue. Nia asks about the invoice.');
        add('Return the jacket and tell Nia', 'story', { choice: 'return' }, 'Nia appreciated your honesty.');
        add('Keep up appearances', 'story', { choice: 'keep' }, 'Nia changed the subject.');
      }
      if (player.persona?.current?.status === 'contradicted') {
        paragraph('Nia can help you respond to the fictional claim that the Chronicle checked.');
        add('Admit the contradiction to Nia', 'persona-reconcile', { choice: 'admit' }, 'Nia appreciated your honesty.');
        add('Show genuine progress to Nia', 'persona-reconcile', { choice: 'improve' }, 'Nia saw how your life has changed.');
      }
    }
    if (id === 'depot') {
      if (job?.kind === 'sorting') {
        paragraph('Parcel label: ' + job.target + '. Sorted: ' + job.steps.length + ' of 3.');
        for (const item of ['blue', 'amber', 'green']) add('Use ' + item + ' bin', 'work', { item });
      } else if (job?.kind === 'delivery') {
        paragraph('Deliver to ' + city.find(site => site.id === job.target).name + '.');
      } else if (!job) {
        if (!player.completed.includes('sorting')) add('Sort parcels · 13 LC', 'job', { kind: 'sorting' });
        if (!player.completed.includes('delivery')) add('Take delivery · ' + today.parcelPay + ' LC', 'job', { kind: 'delivery' });
      }
    }
    if (id === 'market') {
      add('Eat a market meal · ' + today.foodPrice + ' LC', 'food', {}, 'You ate a market meal.');
      if (!player.chair) add('Buy reading chair · 16 LC', 'buy', { item: 'chair' }, 'Delivered to your room.');
      if (!player.bike) add('Buy city bike · 35 LC', 'buy', { item: 'bike' }, 'You now travel faster outside.');
      if (!player.showpiece) add('Rent a gold jacket · 22 LC', 'buy', { item: 'showpiece' }, 'Your jacket is on. Renewal costs 28 LC.');
      body.append(button('Visit the Persona Booth', () => { venue = null; personaBooth(); }));
    }
    if (id === 'lease') {
      paragraph(player.rented ? 'Your apartment costs 8 LC on the next active day.' : 'Your starter room is free. A brighter apartment costs 24 LC up front.');
      if (!player.rented) add('Rent upgraded apartment · 24 LC', 'rent', {}, 'Your apartment has been upgraded.');
    }
    if (id === 'bed') add('Rest', 'rest', {}, 'Energy restored.');
    if (id === 'wash') add('Freshen up', 'wash', {}, 'Hygiene restored.');
    if (id === 'chair') add('Read in your chair', 'relax', {}, 'Happiness restored.');
    if (id === 'hall') {
      paragraph('Today’s vote changes prices or wages tomorrow.');
      paragraph('Meals ' + today.votes.meals + ' / Delivery ' + today.votes.transit);
      if (player.voted !== today.day) {
        add('Fund cheaper meals', 'vote', { choice: 'meals' }, 'Your ballot was counted.');
        add('Raise delivery wages', 'vote', { choice: 'transit' }, 'Your ballot was counted.');
      } else paragraph('Your ballot is recorded.');
      paragraph('Savings: ' + player.savings + ' LC');
      add('Save 5 LC', 'bank', { amount: 5, direction: 'save' });
      add('Withdraw 5 LC', 'bank', { amount: 5, direction: 'withdraw' });
      const loan = data.privateReality.loan;
      if (loan?.remaining > 0) {
        paragraph(`Private credit agreement: ${loan.remaining} LC left, due ${loan.dueDay} UTC.`);
        if (loan.status === 'overdue') paragraph('Overdue. The balance stays fixed.');
        const payment = Math.min(5, loan.remaining, player.cash);
        if (payment > 0 && payment < loan.remaining) add(`Repay ${payment} LC`, 'loan-repay', { openedDay: loan.openedDay, amount: payment });
        add(`Clear balance · ${loan.remaining} LC`, 'loan-repay', { openedDay: loan.openedDay, amount: loan.remaining },
          'Your private agreement is paid.', player.cash >= loan.remaining);
      } else {
        const canBorrow = !loan || dayIndex(today.day) - dayIndex(loan.openedDay) >= LOAN_COOLDOWN_DAYS;
        if (canBorrow) {
          paragraph(`Optional fictional credit. Repay within ${LOAN_DAYS} UTC days. Late balances do not grow.`);
          for (const { principal, fee } of LOAN_TERMS) add(`Borrow ${principal} LC · repay ${principal + fee} LC`, 'loan-open', { principal });
        } else paragraph('Your last agreement is paid. The desk offers one agreement per seven UTC days.');
      }
      body.append(button('Choose a community role', () => { venue = null; phone('Roles'); }));
      body.append(button('Visit virtual communities', () => { venue = null; phone('Communities'); }));
    }
    if (id === 'press') {
      chronicle(body);
      if (player.persona?.current?.status === 'unverified') {
        add('Compare my public claim with city records', 'persona-check', {}, 'The fictional records have been checked.');
      }
      body.append(button('Enter the Story Workshop', () => {
        venue = null;
        storyWorkshop();
      }));
      body.append(button('Read the experience archive', () => {
        venue = null;
        open('Experience Archive', renderArchive);
      }));
    }
    if (id === 'arcade') {
      paragraph('The cabinets host a daily memory sequence; the meme desk lets creators build an original kind joke. Choose either role at Civic Hall first.');
      body.append(button('Open arcade activities', () => { venue = null; phone('Roles'); }));
    }
    if (id === 'commons') {
      paragraph('Neighbors organize the garden, contribute proven work and vote on in-world improvements here.');
      body.append(button('Open virtual communities', () => { venue = null; phone('Communities'); }));
    }
    if (data.storyOffers?.length || Object.keys(player.storyEngine?.active ?? {}).length) {
      body.append(button('Explore local stories', () => { venue = null; phone('Stories'); }));
    }
    if (data.roleTask?.venue === id && !data.roles.completedToday.includes(data.roles.active)) {
      body.append(button('Try today’s role activity', () => { venue = null; phone('Roles'); }));
    }
    if (id === 'depot' && job) add('End shift early', 'cancel', {}, 'Shift ended.');
    for (const action of routeStoryActions(player)) {
      if (player.inside === id) add(action.label, 'route-story', { option: action.option }, 'Journal updated.');
    }
    if (!body.children.length) paragraph('The counter has closed for today. Try the other workplaces.');
  });
}

function neighborConversation(id) {
  const neighbor = data.neighbors?.find(item => item.id === id);
  if (!neighbor) return;
  venue = null;
  open(`Talk with ${neighbor.name}`, body => {
    body.append(node('p', `${neighbor.occupation}. ${neighbor.personality}.`), node('p', neighbor.greeting));
    if (!neighbor.choices.length) body.append(node('p', 'You’ve already talked today. Come back on the next UTC day.'));
    for (const choice of neighbor.choices) body.append(button(choice.label, async () => {
      if (await transact('npc-talk', { npcId: id, choice: choice.id })) neighborConversation(id);
    }));
    if (neighbor.memories.length) body.append(node('p', neighbor.memories[0].label));
  });
}

function neighborNotebook(body) {
  body.append(node('p', 'Your private notes about fictional neighbors and where to find them.'));
  for (const neighbor of data.neighbors ?? []) {
    const location = city.find(site => site.id === neighbor.venue)?.name;
    body.append(node('h3', neighbor.name), node('p', `${neighbor.occupation} at ${location}. ${neighbor.goal}`));
    if (!neighbor.memories.length) continue;
    body.append(node('p', `${neighbor.friendship ? 'Friend. ' : ''}Trust ${neighbor.trust}. Rapport ${neighbor.rapport}.`));
    for (const memory of neighbor.memories.slice(0, 3)) body.append(node('p', `${memory.day}: ${memory.label}`));
  }
}

function chronicle(body, edition = data.city) {
  const today = edition.day === data.city.day;
  body.append(node('p', edition.day + ' · Fictional city edition'), node('h3', edition.headline),
    node('p', edition.headlineSource),
    node('p', edition.shifts + ' completed shifts were recorded for this edition.'),
    node('p', `Market meals ${edition.foodPrice} LC. Parcel wage ${edition.parcelPay} LC.`),
    node('p', `Civic ballot: ${edition.votes.meals} for cheaper meals and ${edition.votes.transit} for higher delivery wages.`));
  if (edition.storiesToday) body.append(node('p', edition.storiesToday + ' original fictional player stories were published in the in-game feed.'));
  if (edition.routeCorrection) body.append(node('p', 'Corrections: Dispatch has updated route 12 to reflect the new street name.'));
  if (edition.routeDispatch) body.append(node('p', 'Fictional journalist’s dispatch: The depot book used the old route number. Civic Hall’s approved street map records the rename.'));
  for (const development of edition.storyDevelopments ?? []) {
    const story = STORY_DEFINITIONS.find(item => item.id === development.storyId);
    const ending = story?.endings.find(item => item.id === development.endingId);
    if (ending) body.append(node('p', `${development.type === 'chronicle-correction' ? 'Fictional correction' : 'Fictional community update'} · ${story.title}: ${ending.text}`));
  }
  if (today && data.previousEditions?.length) {
    const past = node('details');
    past.append(node('summary', 'Past editions'));
    for (const issue of data.previousEditions) past.append(button(`Read issue from ${issue.day}`, () => {
      venue = null;
      open('City Chronicle', archive => {
        chronicle(archive, issue);
        archive.append(button('Return to today', () => phone('Today')));
      });
    }));
    body.append(past);
  }
}

function renderArchive(body) {
  body.append(node('p', 'Your completed fictional experiences. Related paths are authored possibilities, never another player’s private history.'));
  if (!data.archive?.length) {
    body.append(node('p', 'Your archive is waiting for its first completed experience. Try a café shift, investigate a delivery, or follow the jacket story.'));
    return;
  }
  for (const experience of data.archive) {
    const article = node('article');
    article.className = 'feed-story';
    article.append(node('h3', experience.title), node('p', experience.category),
      node('p', experience.outcome), node('p', experience.lesson));
    if (experience.related.length) {
      article.append(node('p', 'Related fictional perspectives:'));
      experience.related.forEach(item => article.append(node('p',
        `${item.title} — ${item.label}. ${item.perspective}: ${item.alternative}`)));
    }
    body.append(article);
  }
}

function catalogSelect(label, options) {
  const wrap = node('label', label);
  const select = node('select');
  for (const [value, title] of Object.entries(options)) {
    const option = node('option', title || 'None');
    option.value = value;
    select.append(option);
  }
  wrap.append(select);
  return { wrap, select };
}

function personaBooth() {
  open('Persona Booth', body => {
    body.append(node('p', 'Choose what your character presents to this fictional community. Hopes are marked as aspirations. Claims about game events can be checked against game records at the Chronicle.'));
    const claim = catalogSelect('Public claim', PERSONA_CLAIMS);
    const framing = catalogSelect('Framing', PERSONA_FRAMINGS);
    body.append(claim.wrap, framing.wrap, button('Update public persona', async () => {
      if (await transact('persona-present', { claim: claim.select.value, framing: framing.select.value },
        'Your fictional public persona was updated.')) phone('Persona');
    }));
  });
}

function storyWorkshop() {
  open('Story Workshop', body => {
    body.append(node('p', 'Create an original story for this fictional city. It stays inside Plotfolk Life. Open fiction is always welcome; claims about game events are marked by their in-world evidence.'));
    const form = node('form');
    form.className = 'story-form';
    const framing = catalogSelect('How is this story framed?', STORY_FRAMINGS);
    form.append(framing.wrap);
    const choices = {};
    for (const [part, options] of Object.entries(STORY_PARTS)) {
      const field = catalogSelect(part[0].toUpperCase() + part.slice(1), options);
      choices[part] = field.select;
      form.append(field.wrap);
    }
    const anonymous = node('input');
    anonymous.type = 'checkbox';
    const anonymousLabel = node('label', 'Hide my fictional name from other players');
    anonymousLabel.append(anonymous);
    form.append(anonymousLabel);
    const preview = node('section');
    preview.className = 'story-preview';
    const draft = () => Object.fromEntries(Object.entries(choices).map(([part, select]) => [part, select.value]));
    const updatePreview = () => {
      const story = composeStory(draft(), framing.select.value);
      preview.replaceChildren(node('h3', story.title), node('p', story.label), node('p', story.body));
    };
    form.addEventListener('change', updatePreview);
    updatePreview();
    form.append(button('Publish fictional story', async () => {
      if (await transact('publish-story', {
        selection: draft(), framing: framing.select.value, anonymous: anonymous.checked,
      }, 'Your story is now in the fictional community feed.')) phone('Feed');
    }));
    body.append(form, preview);
  });
}

function storyFeed(body) {
  body.append(node('p', 'Original stories made inside Plotfolk Life. These are fictional gameplay, not real Reddit posts. Visit the Chronicle office to publish your own.'));
  const stories = data.stories ?? [];
  const cityUpdate = node('details');
  cityUpdate.append(node('summary', `City bulletin: ${data.city.headline}`));
  chronicle(cityUpdate);
  body.append(cityUpdate);
  for (const club of data.communities?.clubs ?? []) if (club.myRole && club.goal.complete) {
    body.append(node('p', `${club.title} reached its shared fictional goal today.`));
  }
  if (data.storyOffers?.length) body.append(button('See opportunities at this location', () => phone('Stories')));
  if (!stories.length) body.append(node('p', 'No player stories have been published yet. Visit the Story Workshop at the Chronicle office.'));
  for (const story of stories) {
    const article = node('article');
    article.className = 'feed-story';
    article.append(node('h3', story.title), node('p', story.label + ' by ' + story.authorName), node('p', story.body));
    const responses = Object.entries(story.responses ?? {}).flatMap(([type, choices]) =>
      Object.entries(choices).filter(([, total]) => total > 0)
        .map(([choice, total]) => `${STORY_RESPONSES[type]?.[choice] ?? choice}: ${total}`));
    if (responses.length) {
      const discussion = node('details');
      discussion.append(node('summary', 'Fictional community responses'));
      const list = node('ul');
      for (const response of responses) list.append(node('li', response));
      discussion.append(list);
      article.append(discussion);
    }
    if (story.claimStatus === 'unverified-in-world') article.append(node('p', 'This game-event claim has no attached fictional evidence.'));
    if (story.followup) article.append(node('p', 'Follow-up: ' + story.followup.text));
    const type = catalogSelect('Respond with', Object.fromEntries(Object.keys(STORY_RESPONSES).map(key => [key, key[0].toUpperCase() + key.slice(1)])));
    const choice = catalogSelect('Your response', STORY_RESPONSES.reaction);
    type.select.addEventListener('change', () => {
      choice.select.replaceChildren();
      for (const [value, title] of Object.entries(STORY_RESPONSES[type.select.value])) {
        const option = node('option', title);
        option.value = value;
        choice.select.append(option);
      }
    });
    article.append(type.wrap, choice.wrap, button('Send in-world response', async () => {
      if (await transact('respond-story', {
        storyId: story.id, responseType: type.select.value, choice: choice.select.value,
      }, 'Your response was recorded.')) phone('Feed');
    }));
    if (story.mine && !story.followup) {
      const twist = catalogSelect('Story follow-up twist', STORY_PARTS.twist);
      article.append(twist.wrap, button('Add follow-up', async () => {
        if (await transact('story-followup', { storyId: story.id, twist: twist.select.value }, 'The follow-up is live.')) phone('Feed');
      }));
    }
    body.append(article);
  }
}

function personaPage(body) {
  const own = data.privateReality;
  const current = data.player.persona?.current;
  body.append(node('h3', 'Public persona'), node('p', current
    ? `${PERSONA_CLAIMS[current.claim]} · ${current.framing === 'aspirational' ? 'Aspirational' : current.status}`
    : 'You have not chosen a public claim. Visit the Persona Booth at the market.'));
  body.append(node('h3', 'Private fictional reality'),
    node('p', `Cash ${own.cash} LC, savings ${own.savings} LC. Happiness ${own.happiness}.`),
    node('p', own.possessions.jacketRental ? 'The gold jacket is rented, with a 28 LC renewal when due.' : 'No active gold jacket rental.'),
    node('p', own.possessions.upgradedApartmentLease ? 'Your upgraded apartment is leased, with 8 LC rent when due.' : 'Your starter room has no rent.'));
  if (own.loan) body.append(node('p', own.loan.remaining
    ? `Private credit: ${own.loan.remaining} LC left, due ${own.loan.dueDay} UTC. ${own.loan.status === 'overdue' ? 'Overdue. ' : ''}Repay at Civic Hall.`
    : 'Your last private credit agreement is paid.'));
  if (current?.status === 'unverified') body.append(node('p', 'Visit the Chronicle office to compare your claim with fictional records.'));
  if (current?.status === 'contradicted') body.append(node('p', 'Talk with Nia at Sunbeam Café to admit the gap or show real progress.'));
  if (data.personas?.length) {
    body.append(node('h3', 'Public updates around town'));
    data.personas.forEach(persona => body.append(node('p', `${persona.name}: ${persona.claim} (${persona.status})`)));
  }
}

function storyPage(body) {
  const location = data.player.inside ?? 'street';
  body.append(node('p', 'Fictional incidents unfold in the 3D world. Travel to each clue before choosing an outcome.'));
  for (const [storyId, active] of Object.entries(data.player.storyEngine?.active ?? {})) {
    const definition = STORY_DEFINITIONS.find(item => item.id === storyId);
    if (!definition) continue;
    const section = node('section');
    section.className = 'feed-story';
    section.append(node('h3', definition.title));
    const stage = definition.stages.find(item => item.id === active.stage);
    if (stage) section.append(node('p', stage.text), node('p', `Next scene: ${stage.location === 'street' ? 'Juniper Square' : city.find(site => site.id === stage.location)?.name ?? stage.location}.`));
    for (const clue of definition.evidence) {
      if (active.evidence.includes(clue.id)) section.append(node('p', `Clue found: ${clue.description}`));
      else if (clue.location === location) section.append(button(`Inspect ${clue.description}`, async () => {
        if (await transact('story-evidence', { storyId, evidenceId: clue.id })) phone('Stories');
      }));
      else section.append(node('p', `Find a clue at ${clue.location === 'street' ? 'Juniper Square' : city.find(site => site.id === clue.location)?.name ?? clue.location}.`));
    }
    if (stage?.location === location) for (const choice of stage.choices) section.append(button(choice.label, async () => {
      if (await transact('story-choice', { storyId, choiceId: choice.id })) phone('Stories');
    }));
    body.append(section);
  }
  for (const offer of data.storyOffers ?? []) {
    if (offer.follows) body.append(node('p', `Follow-up to ${offer.follows}`));
    body.append(button(`Begin ${offer.title}`, async () => {
      if (await transact('story-start', { storyId: offer.id, event: offer.event })) phone('Stories');
    }));
  }
  if (!data.storyOffers?.length && !Object.keys(data.player.storyEngine?.active ?? {}).length) body.append(node('p', 'No new story is ready here today. Visit another location or return tomorrow.'));
  for (const entry of data.player.storyEngine?.history?.slice(0, 4) ?? []) body.append(node('p', `${entry.title}: ${entry.outcome}`));
}

function arcadeMemory(body, challenge) {
  const board = node('section');
  const round = [];
  let recalling = false;
  function draw() {
    board.replaceChildren();
    if (!recalling) {
      board.append(node('p', `Memorize: ${challenge.sequence.join(', ')}.`),
        button('Hide sequence and play', () => { recalling = true; draw(); }));
      return;
    }
    const status = node('p', round.length ? `Your sequence: ${round.join(', ')}.` : 'Enter the three colors from memory.');
    status.setAttribute('aria-live', 'polite');
    board.append(status);
    for (const color of ['amber', 'blue', 'green']) {
      const control = button(color, () => { round.push(color); draw(); board.querySelector('[data-focus]')?.focus(); });
      control.disabled = round.length >= challenge.sequence.length;
      if (!control.disabled) control.dataset.focus = '';
      board.append(control);
    }
    const submit = button('Complete role activity', async () => {
      if (await transact('role-activity', { role: 'gamer', response: { sequence: round } })) phone('Roles');
    });
    submit.disabled = round.length !== challenge.sequence.length;
    if (!submit.disabled) submit.dataset.focus = '';
    board.append(button('Reset round', () => { round.length = 0; recalling = false; draw(); }), submit);
  }
  draw();
  body.append(board);
}

function rolePage(body) {
  const { roles, roleTask } = data;
  body.append(node('p', `Current role: ${roles.active ? ROLE_DEFINITIONS[roles.active].title : 'Choose a role at Civic Hall'}. Role progress persists with your character.`));
  if (data.player.inside === 'hall') for (const [role, definition] of Object.entries(ROLE_DEFINITIONS)) {
    body.append(button(`Choose ${definition.title}`, async () => {
      if (await transact('role-select', { role })) phone('Roles');
    }));
  }
  if (!roleTask) return;
  body.append(node('p', roleTask.prompt), node('p', `Activity location: ${roleTask.venue === 'street' ? 'Juniper Square' : city.find(site => site.id === roleTask.venue)?.name ?? roleTask.venue}.`));
  if (roles.completedToday.includes(roles.active)) { body.append(node('p', 'Completed today. Return tomorrow for another challenge.')); return; }
  if ((data.player.inside ?? 'street') !== roleTask.venue) return;
  if (roleTask.projects && !roleTask.projects.length) {
    body.append(node('p', 'No completed project is ready to file today.'));
    return;
  }
  if (roles.active === 'gamer') { arcadeMemory(body, roleTask); return; }
  const fields = {};
  const addField = (label, key, values) => {
    const field = catalogSelect(label, Object.fromEntries(values.map(value => [value, value.replaceAll('-', ' ')])));
    fields[key] = field.select;
    body.append(field.wrap);
  };
  switch (roles.active) {
    case 'moderator': addField('Rule', 'rule', roleTask.rules); addField('Evidence', 'evidence', [roleTask.evidence]); addField('Decision', 'decision', roleTask.decisions); break;
    case 'investigator': addField('Conclusion after visiting both records', 'conclusion', roleTask.conclusions); break;
    case 'memelord': addField('Original template', 'template', Object.keys(roleTask.templates)); addField('Caption', 'caption', Object.keys(roleTask.captions)); break;
    case 'debater': addField('Source', 'source', roleTask.sources); addField('Tone', 'tone', roleTask.tones); addField('Position', 'position', ['compromise', 'insist']); break;
    case 'advisor': addField('Advice', 'choice', roleTask.choices); break;
    case 'organizer': addField('Contribution', 'contribution', roleTask.contributions); break;
    case 'collector': addField('Item earned', 'item', roleTask.items); break;
    case 'lurker': addField('What did you notice?', 'observation', roleTask.choices); break;
    case 'factchecker': addField('Record', 'record', roleTask.records); addField('Verdict', 'verdict', roleTask.verdicts); break;
    case 'storyteller':
    case 'confessor':
    case 'theorist':
    case 'journalist': {
      const project = catalogSelect('In-world project', Object.fromEntries(roleTask.projects.map(item => [item.id, item.title])));
      fields.project = project.select;
      body.append(project.wrap);
      if (roleTask.choices) addField('Your approach', 'choice', roleTask.choices);
      break;
    }
  }
  body.append(button('Complete role activity', async () => {
    const response = Object.fromEntries(Object.entries(fields).map(([key, select]) => [key, select.value]));
    if (await transact('role-activity', { role: roles.active, response })) phone('Roles');
  }));
  body.append(node('p', `Shared garden contributions today: ${roles.sharedGarden.contributions} of ${roles.sharedGarden.target}.`));
}

function communityPage(body) {
  const state = data.communities;
  body.append(node('p', 'Virtual Plotfolk communities share in-game goals. They do not create or moderate real Reddit communities.'));
  if (!data.communitiesInitialized) {
    body.append(button('Open my community profile', async () => {
      if (await transact('community-init')) phone('Communities');
    }));
    return;
  }
  if (data.player.inside === 'hall') for (const [topic, title] of Object.entries(CLUB_TOPICS)) {
    if (state.clubs.some(club => club.topic === topic)) continue;
    const access = catalogSelect(`Membership for ${title}`, { open: 'Open membership', invite: 'Invitation only' });
    body.append(access.wrap, button(`Start ${title}`, async () => {
      if (await transact('club-create', { topic, access: access.select.value })) phone('Communities');
    }));
  }
  for (const club of state.clubs) {
    const section = node('section');
    section.className = 'feed-story';
    section.append(node('h3', club.title), node('p', `${club.memberCount} members. Today’s shared goal: ${club.goal.goal}, ${club.goal.progress} of ${club.goal.target}.`));
    if (!club.myRole && club.access === 'open') section.append(button('Join community', async () => {
      if (await transact('club-join', { clubId: club.id })) phone('Communities');
    }));
    if (club.myRole) {
      section.append(node('p', `Your role: ${club.myRole}.`));
      if (club.inviteCandidates?.length) {
        const options = Object.fromEntries(club.inviteCandidates.map(person => [person.handle, person.name]));
        const invite = catalogSelect(`Invite a neighbor to ${club.title}`, options);
        section.append(invite.wrap, button('Send club invitation', async () => {
          if (await transact('club-invite', { clubId: club.id, targetHandle: invite.select.value }, 'Club invitation sent.')) phone('Communities');
        }));
      }
      for (const member of club.members.filter(item => item.handle !== state.myHandle)) {
        section.append(node('p', `${member.name}, ${member.role}`));
        if (club.myRole !== 'organizer') continue;
        const role = catalogSelect(`Club role for ${member.name}`, { member: 'Member', steward: 'Steward' });
        role.select.value = member.role;
        section.append(role.wrap, button('Save club role', async () => {
          if (await transact('club-role', { clubId: club.id, targetHandle: member.handle, role: role.select.value })) phone('Communities');
        }), button(`Transfer leadership to ${member.name}`, () => {
          open('Transfer club leadership', confirmation => {
            confirmation.append(node('p', `${member.name} will become organizer of ${club.title}. You will become a steward.`),
              button('Confirm transfer', async () => {
                if (await transact('club-role', { clubId: club.id, targetHandle: member.handle, role: 'organizer' })) phone('Communities');
              }), button('Cancel', () => phone('Communities')));
          });
        }));
      }
      section.append(button('Contribute completed activity', async () => {
        if (await transact('club-contribute', { clubId: club.id })) phone('Communities');
      }));
      if (club.goal.proposal) for (const vote of ['support', 'oppose']) section.append(button(`${vote} proposal`, async () => {
        if (await transact('club-vote', { clubId: club.id, vote })) phone('Communities');
      }));
      if (['organizer', 'steward'].includes(club.myRole) && !club.goal.proposal) for (const [choice, title] of Object.entries(IMPROVEMENTS)) section.append(button(`Propose: ${title}`, async () => {
        if (await transact('club-propose', { clubId: club.id, choice })) phone('Communities');
      }));
      section.append(button('Leave community', async () => {
        if (await transact('club-leave', { clubId: club.id })) phone('Communities');
      }));
      for (const report of club.reports ?? []) for (const resolution of ['reviewed', 'dismissed']) section.append(button(`${resolution} report: ${REPORT_REASONS[report.reason]}`, async () => {
        if (await transact('club-resolve-report', { reportId: report.id, resolution })) phone('Communities');
      }));
    }
    for (const [reason, title] of Object.entries(REPORT_REASONS)) section.append(button(`Report: ${title}`, async () => {
      if (await transact('club-report', { clubId: club.id, reason })) phone('Communities');
    }));
    body.append(section);
  }
  if (!state.clubs.length) body.append(node('p', 'No virtual community has formed yet. Visit Civic Hall to start one.'));
  for (const invite of state.friendInvites) {
    body.append(node('p', `${invite.from} invited you to become fictional friends.`));
    for (const accept of [true, false]) body.append(button(accept ? 'Accept friendship' : 'Decline friendship', async () => {
      if (await transact('friend-answer', { invitationId: invite.id, accept })) phone('Communities');
    }));
  }
  for (const invite of state.clubInvites) body.append(button(`Join invited ${CLUB_TOPICS[invite.topic]}`, async () => {
    if (await transact('club-join', { clubId: invite.clubId })) phone('Communities');
  }), button(`Decline invitation to ${CLUB_TOPICS[invite.topic]}`, async () => {
    if (await transact('club-decline', { clubId: invite.clubId, invitationId: invite.id })) phone('Communities');
  }));
  for (const invite of state.visitInvites) {
    body.append(node('p', `${invite.host} invited you to visit their fictional home today.`));
    for (const accept of [true, false]) body.append(button(accept ? 'Accept home visit' : 'Decline home visit', async () => {
      if (await transact('visit-answer', { visitId: invite.id, accept })) phone('Communities');
    }));
  }
  if (state.directory.length) body.append(node('h3', 'Discoverable neighbors'));
  for (const neighbor of state.directory) {
    const row = node('p', neighbor.name + ' ');
    row.append(button('Invite friendship', async () => {
      if (await transact('friend-request', { targetHandle: neighbor.handle })) phone('Communities');
    }), button('Block', async () => {
      if (await transact('character-block', { targetHandle: neighbor.handle })) phone('Communities');
    }));
    body.append(row);
  }
  if (state.friends.length) body.append(node('h3', 'Fictional friends'));
  for (const friend of state.friends) {
    const row = node('p', friend.name + ' ');
    row.append(button('Invite home visit', async () => {
      if (await transact('visit-invite', { targetHandle: friend.handle })) phone('Communities');
    }), button('Block', async () => {
      if (await transact('character-block', { targetHandle: friend.handle })) phone('Communities');
    }));
    body.append(row);
  }
  for (const blocked of state.blocked) body.append(button(`Unblock ${blocked.name}`, async () => {
    if (await transact('character-unblock', { targetHandle: blocked.handle })) phone('Communities');
  }));
  const privacy = node('section');
  privacy.append(node('h3', 'Privacy choices'));
  for (const [field, enabled] of Object.entries(state.privacy)) privacy.append(button(`${enabled ? 'Disable' : 'Enable'} ${field.replaceAll(/([A-Z])/g, ' $1').toLowerCase()}`, async () => {
    if (await transact('club-privacy', { field, enabled: !enabled })) phone('Communities');
  }));
  body.append(privacy);
}

function interact() {
  const candidate = context();
  if (!candidate || dialog.open) return;
  if (candidate.id === 'exit') transact('leave');
  else if (!data.player.inside) transact('enter', { site: candidate.id });
  else if (candidate.npcId) neighborConversation(candidate.npcId);
  else showVenue(candidate.id);
}

function phone(initialTab = 'Today') {
  venue = null;
  open('Your phone', body => {
    const player = data.player;
    const tabs = node('nav');
    tabs.className = 'phone-tabs';
    const detail = node('section');
    const pages = {
      Stories: () => storyPage(detail),
      Roles: () => rolePage(detail),
      Communities: () => communityPage(detail),
      Neighbors: () => neighborNotebook(detail),
      Feed: () => storyFeed(detail),
      Archive: () => renderArchive(detail),
      Persona: () => personaPage(detail),
      Today: () => {
        chronicle(detail);
        detail.append(node('p', (player.progression.done ? 'Completed: ' : 'Today’s goal: ') + player.progression.objective),
          node('p', 'Active in the past week: ' + player.progression.daysInLastWeek + ' days.'));
        const weekly = player.progression.weekly;
        detail.append(node('h3', 'This UTC week: ' + weekly.title));
        const goals = node('ul');
        for (const criterion of weekly.criteria) goals.append(node('li', (criterion.done ? 'Done: ' : '') + criterion.label));
        detail.append(goals);
        if (weekly.complete) detail.append(node('p', 'Weekly challenge complete. You earned 5 experience.'));
        if (player.progression.badges.length) detail.append(node('p', 'Achievements: ' + player.progression.badges.join(', ')));
        detail.append(node('p', player.job?.kind === 'delivery'
          ? 'Active parcel: ' + city.find(site => site.id === player.job.target).name
          : player.completed.length ? 'Shifts finished today: ' + player.completed.join(', ') : 'Take a shift at the depot or Sunbeam Café.'));
      },
      Journal: () => {
        const hint = routeStoryHint(player.routeStory);
        if (hint) detail.append(node('p', hint));
        player.journal.forEach(entry => detail.append(node('p', entry)));
        if (player.xp > 0 || player.story) detail.append(button('Preview a shareable story', () => {
          open('Share your ' + brand.name + ' story', preview => {
            const summary = player.story === 'resolved'
              ? 'I returned a rented jacket and told a friend the truth in ' + brand.name + '.'
              : 'I completed ' + (player.skills.cafe + player.skills.delivery + player.skills.sorting) +
                ' shifts in ' + brand.name + ' and started making a life in Juniper Square.';
            const text = node('textarea');
            text.className = 'share-preview';
            text.readOnly = true;
            text.value = summary;
            text.setAttribute('aria-label', 'Story preview');
            preview.append(text, node('p', 'Copy this into the Reddit post’s comments if you want to share.'));
            preview.append(button('Copy story', async () => {
              try { await navigator.clipboard.writeText(summary); preview.append(node('p', 'Story copied.')); }
              catch { text.select(); }
            }));
          });
        }));
      },
      Inventory: () => detail.append(node('p', [
        player.chair && 'Reading chair at home',
        player.bike && 'City bike',
        player.showpiece && 'Gold jacket rental',
      ].filter(Boolean).join(' / ') || 'Your pockets are empty.')),
      Profile: () => {
        detail.append(node('p', player.name + ' · ' + player.background), node('p', 'Aspiration: ' + player.aspiration),
          node('p', 'Clout ' + player.clout + ' / Credibility ' + player.credibility + ' / Nia’s trust ' + player.trust),
          node('p', 'Experience ' + player.xp + ' / Savings ' + player.savings + ' LC'));
        const first = node('select');
        first.setAttribute('aria-label', 'New first name');
        names.forEach(name => first.append(node('option', name)));
        const last = node('select');
        last.setAttribute('aria-label', 'New surname');
        surnames.forEach(name => last.append(node('option', name || 'No surname')));
        last.querySelectorAll('option').forEach((option, index) => { option.value = surnames[index]; });
        const current = player.name.split(' ');
        first.value = current[0];
        last.value = current.slice(1).join(' ');
        detail.append(node('p', 'Choose a new fictional display name. Your save and player identity stay the same.'), first, last,
          button('Rename character', async () => {
            if (await transact('rename', { name: fictionalName(first.value, last.value) })) {
              close();
              message('Your new fictional name is ' + data.player.name + '.');
            }
          }));
      },
      Ledger: () => player.ledger.length ? player.ledger.forEach(entry => detail.append(node('p',
        entry.day + ' / ' + entry.label + ' / ' + (entry.amount > 0 ? '+' : '') + entry.amount + ' LC')))
        : detail.append(node('p', 'Your ledger is empty.')),
      Settings: () => {
        detail.append(node('p', 'Your Reddit account ID connects you to this fictional save. Your private balance, journal, and needs are visible only to you in game. LifeCoins have no monetary value.'));
        detail.append(node('p', 'Use WASD, the arrow keys or the joystick to walk. Tap reachable ground to walk there, drag to turn, and scroll or pinch to zoom. Press E to interact, I for inventory, or P for the phone.'));
        if (presence) {
          const neighbors = node('label', 'Show live neighbors and share my fictional avatar');
          const toggle = node('input');
          toggle.type = 'checkbox';
          toggle.checked = liveNeighbors;
          toggle.addEventListener('change', () => {
            liveNeighbors = toggle.checked;
            try { localStorage.setItem('plotfolk.neighbors', liveNeighbors ? 'on' : 'off'); } catch {}
            refreshPresence();
          });
          neighbors.append(toggle);
          detail.append(neighbors);
        }
        const graphics = node('label', 'Graphics quality');
        const options = node('select');
        for (const [value, title] of Object.entries({ auto: 'Automatic', low: 'Low', medium: 'Medium', high: 'High' })) {
          const option = node('option', title);
          option.value = value;
          options.append(option);
        }
        options.value = quality.mode;
        options.addEventListener('change', () => {
          quality.setMode(options.value);
          try { localStorage.setItem('plotfolk.graphics', quality.mode); } catch {}
        });
        graphics.append(options);
        detail.append(graphics);
        const performance = render?.stats?.();
        if (performance) detail.append(node('p', `${quality.level} quality · ${performance.drawCalls} draw calls · ${performance.triangles} triangles`));
        if (canvas.dataset.renderer === 'compatibility') detail.append(button('Retry 3D graphics', () => {
          close();
          refreshScene();
        }));
        const state = node('p', motion.reducedMotion ? 'Reduced motion enabled' : 'Reduced motion disabled');
        detail.append(button('Toggle reduced motion', () => {
          motion.reducedMotion = !motion.reducedMotion;
          state.textContent = motion.reducedMotion ? 'Reduced motion enabled' : 'Reduced motion disabled';
        }), state);
        detail.append(button('Delete save…', () => open('Delete your save?', confirmation => {
          confirmation.append(node('p', 'This removes your character and personal history.'), button('Permanently delete', async () => {
            try { presence?.stop(); await api('/api/player', { method: 'DELETE' }); location.reload(); }
            catch (error) { confirmation.append(node('p', error.message)); }
          }));
        })));
      },
    };
    for (const [label, show] of Object.entries(pages)) tabs.append(button(label, () => {
      detail.replaceChildren();
      tabs.querySelector('[aria-current]')?.removeAttribute('aria-current');
      [...tabs.children].find(tab => tab.textContent === label)?.setAttribute('aria-current', 'page');
      show();
    }));
    body.append(tabs, detail);
    [...tabs.children].find(tab => tab.textContent === initialTab)?.setAttribute('aria-current', 'page');
    pages[initialTab]();
  });
}

function characterSelect(form, label, key, options, selected = 0) {
  const wrap = node('label', label);
  const control = node('select');
  control.name = key;
  options.forEach((value, index) => {
    const item = node('option', value);
    item.value = index;
    control.append(item);
  });
  control.value = selected;
  wrap.append(control);
  form.append(wrap);
}

function appearanceControls(form, current = {}) {
  const fields = [
    ['Skin tone', 'skin', skins.map((_, index) => 'Tone ' + (index + 1)), skins.indexOf(current.skin)],
    ['Outfit', 'outfit', outfitLabels, outfits.indexOf(current.outfit)],
    ['Hair', 'hair', hairstyles, current.hair],
    ['Face', 'face', faceStyles, current.face],
    ['Accessory', 'accessory', accessories.slice(0, current.xp >= cityPinXp ? 4 : 3), current.accessory],
  ];
  for (const [label, key, options, selected] of fields) {
    characterSelect(form, label, key, options, selected >= 0 && selected < options.length ? selected : 0);
  }
  return () => ({
    skin: skins[Number(form.elements.skin.value)],
    outfit: outfits[Number(form.elements.outfit.value)],
    hair: Number(form.elements.hair.value),
    face: Number(form.elements.face.value),
    accessory: Number(form.elements.accessory.value),
    showpiece: Boolean(current.showpiece),
  });
}

function previewCharacter(container, form, appearance) {
  const frame = node('div');
  frame.className = 'avatar-stage';
  const preview = node('canvas');
  preview.className = 'avatar-preview';
  preview.setAttribute('role', 'img');
  preview.setAttribute('aria-label', 'Live 3D preview of your fictional character');
  let renderer;
  const rotate = button('Turn character', () => renderer?.turn());
  rotate.disabled = true;
  frame.append(preview, rotate);
  container.append(frame);
  const change = () => renderer?.update(appearance());
  form.addEventListener('change', change);
  const loadPreview = !local || import.meta.env?.DEV || import.meta.env?.PROD;
  const showFallback = () => frame.replaceChildren(node('p', '3D preview is unavailable on this device. Your choices will still save.'));
  (loadPreview ? import('./avatar-preview.mjs') : Promise.reject(new Error('Unbundled preview'))).then(({ createAvatarPreview }) => {
    if (!frame.isConnected) return;
    renderer = createAvatarPreview(preview, appearance());
    rotate.disabled = false;
  }).catch(showFallback);
  return () => { form.removeEventListener('change', change); renderer?.dispose(); };
}

let disposeWardrobe;
function openWardrobe() {
  venue = null;
  open('Wardrobe mirror', body => {
    const form = node('form');
    form.className = 'wardrobe-form';
    const appearance = appearanceControls(form, data.player);
    disposeWardrobe = previewCharacter(body, form, appearance);
    if (data.player.xp < cityPinXp) body.append(node('p', 'The city pin unlocks at 30 experience.'));
    if (data.player.showpiece) body.append(node('p', 'The rented jacket covers your selected outfit until it is returned.'));
    const submit = node('button', 'Save outfit');
    form.append(submit);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (await transact('wardrobe', appearance(), 'Your new look is saved.')) close();
    });
    body.append(form);
  });
}

function onboarding() {
  const start = $('#start');
  start.replaceChildren(node('h1', 'Make yourself at home'), node('p', 'Choose who you’ll be in ' + brand.name + '.'));
  if (presence) start.append(node('p', 'Other players in public places can see your fictional avatar. You can turn this off in Phone → Settings.'));
  const form = node('form');
  const select = (label, key, options) => characterSelect(form, label, key, options);
  select('Nickname', 'nickname', names);
  select('Surname', 'surname', surnames.map(name => name || 'No surname'));
  form.append(button('Randomize fictional name', () => {
    form.elements.nickname.value = Math.floor(Math.random() * names.length);
    form.elements.surname.value = Math.floor(Math.random() * surnames.length);
  }));
  select('Background', 'background', backgrounds);
  const appearance = appearanceControls(form);
  select('Aspiration', 'aspiration', aspirations);
  const disposePreview = previewCharacter(start, form, appearance);
  const submit = node('button', 'Move in');
  form.append(submit);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, Number(value)]));
    fields.name = fictionalName(names[fields.nickname], surnames[fields.surname]);
    delete fields.nickname;
    delete fields.surname;
    fields.background = backgrounds[fields.background];
    fields.aspiration = aspirations[fields.aspiration];
    Object.assign(fields, appearance());
    submit.disabled = true;
    if (await transact('create', fields)) { disposePreview(); begin(); }
    else submit.disabled = false;
  });
  start.append(form);
}

function begin() {
  $('#start').hidden = true;
  $('.hud').hidden = false;
  $('#joystick').hidden = false;
  $('#needs').hidden = false;
  updateHud();
  if (!render) refreshScene();
  refreshPresence();
  message(touchControls.matches ? 'Use the joystick or tap the ground. Walk up to a door to enter.'
    : 'Walk up to a door. Press E or select the interaction prompt.');
}

const controls = createControls({
  stick: $('#joystick'),
  motion,
  active: () => Boolean(data?.player && render && !dialog.open),
  onInteract: interact,
  onPhone: phone,
  onInventory: () => phone('Inventory'),
  onTap(x, y) {
    const ground = render.pickGround?.(x, y);
    if (!ground) return;
    controls.walkTo(walkingRoute(motion, ground, Boolean(data.player.inside), scene.colliders));
  },
});
$('#phone').addEventListener('click', () => phone());
$('#inventory').addEventListener('click', () => phone('Inventory'));
$('#close').addEventListener('click', close);
dialog.addEventListener('close', () => {
  venue = null;
  disposeWardrobe?.();
  disposeWardrobe = null;
});
$('#interact').addEventListener('click', interact);
board.addEventListener('click', event => {
  if (!data?.player || data.player.inside || dialog.open) return;
  if (!render) { message('The city is still drawing. Try the map again in a moment.'); return; }
  const site = city.find(item => item.id === event.target.dataset.site);
  const bounds = board.getBoundingClientRect();
  const destination = site
    ? { x: site.x, z: site.z + 3.25 }
    : { x: (event.clientX - bounds.left) / bounds.width * 50 - 25,
        z: (event.clientY - bounds.top) / bounds.height * 54 - 27 };
  const route = walkingRoute(motion, destination, false, scene.colliders);
  if (route.length) controls.walkTo(route);
  else message('Choose a reachable place on the map.');
});

for (const site of city) {
  const mark = node('span', site.id === 'commons' ? 'Club' : site.name.split(' ')[0]);
  mark.dataset.site = site.id;
  mark.tabIndex = 0;
  mark.setAttribute('role', 'button');
  mark.setAttribute('aria-label', 'Walk to ' + site.name);
  mark.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    mark.click();
  });
  mark.style.left = `clamp(14px, ${(site.x + 25) * 2}%, 100% - 14px)`;
  mark.style.top = (site.z + 27) / 54 * 100 + '%';
  board.append(mark);
}
board.append(mapDot);

let last = performance.now();
const started = last;
function frame(now) {
  // Software rendering and busy mobile devices can miss several frames. Catch up in
  // small collision-safe steps so walking does not slow down with the frame rate.
  const elapsed = Math.min((now - last) / 1000, .25);
  last = now;
  if (!document.hidden && render && data?.player) {
    quality.record(now);
    motion.quality = quality.preset;
    motion.players = presence?.sample() ?? [];
    const player = data.player;
    motion.npcs = neighborhoodAt(player.inside, Date.now(), motion.reducedMotion);
    const inside = Boolean(player.inside);
    motion.moving = false;
    let remaining = elapsed;
    while (remaining > 0 && !dialog.open && !busy) {
      const step = Math.min(remaining, .05);
      remaining -= step;
      const speed = (player.bike && !inside ? 8.4 : 5) * step;
      const { x, z } = controls.movement(speed);
      if (!x && !z) break;
      let moved = false;
      if (canWalk(motion.x + x, motion.z, inside, scene.colliders)) {
        motion.x += x;
        moved ||= Boolean(x);
      }
      if (canWalk(motion.x, motion.z + z, inside, scene.colliders)) {
        motion.z += z;
        moved ||= Boolean(z);
      }
      motion.moving ||= moved;
      if (moved) motion.angle = Math.atan2(x, z);
    }
    const labels = render.draw(motion, (now - started) / 1000);
    labels.forEach((label, index) => {
      let item = sceneLabels.children[index];
      if (!item) {
        item = node('span');
        sceneLabels.append(item);
      }
      if (item.textContent !== label.label) item.textContent = label.label;
      item.classList.toggle('player-label', Boolean(label.remote));
      item.hidden = Boolean(label.hidden);
      item.style.transform = 'translate(' + label.x + 'px,' + label.y + 'px) translate(-50%,-50%)';
    });
    while (sceneLabels.children.length > labels.length) sceneLabels.lastElementChild.remove();
    mapDot.style.left = (motion.x + 25) * 2 + '%';
    mapDot.style.top = (motion.z + 27) / 54 * 100 + '%';
    const closest = context();
    const prompt = $('#interact');
    prompt.hidden = !closest;
    if (closest) {
      const action = closest.id === 'exit' ? 'Exit to ' : closest.npcId ? 'Talk with ' : player.inside ? 'Use ' : 'Enter ';
      const text = action + closest.name + (touchControls.matches ? '' : ' [E]');
      if (prompt.textContent !== text) prompt.textContent = text;
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

async function initialize() {
  try {
    data = await api('/api/init');
    if (!data.signedIn) $('#loading').textContent = 'Sign in to Reddit, then reopen the post to save your progress.';
    else if (data.player) begin();
    else onboarding();
  } catch {
    $('#loading').textContent = 'The city couldn’t load.';
    $('#start').append(button('Try again', () => location.reload()));
  }
}
initialize();

let refreshing = false;
async function refreshPublicCity() {
  if (document.hidden || refreshing || busy || !data?.player) return;
  const current = data;
  refreshing = true;
  try {
    const fresh = await api('/api/init');
    if (data !== current || busy || !fresh.player || fresh.player.inside !== current.player.inside) return;
    data = fresh;
    if (fresh.player.rented !== current.player.rented || fresh.player.showpiece !== current.player.showpiece) refreshScene();
    updateHud();
    if (venue === 'hall' && fresh.city.day !== current.city.day) showVenue(venue);
    else if (venue === 'hall') {
      const tally = $('#panel-body p:nth-child(2)');
      if (tally && tally.textContent.startsWith('Meals ')) tally.textContent = 'Meals ' + fresh.city.votes.meals + ' / Delivery ' + fresh.city.votes.transit;
    }
  } catch {
    // Active gameplay remains usable while a background refresh is unavailable.
  } finally {
    refreshing = false;
  }
}
setInterval(refreshPublicCity, 20000);
document.addEventListener('visibilitychange', () => {
  quality.resetSample();
  refreshPresence();
  refreshPublicCity();
});

window.addEventListener('pagehide', () => presence?.stop());
window.addEventListener('pageshow', refreshPresence);
