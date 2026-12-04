import { city, backgrounds, names, skins, outfits, aspirations, recipes, dayIndex } from './map.mjs';
import { buildScene } from './scene.mjs';
import { createNativeRenderer } from './native.mjs';
import { createCompatibilityRenderer } from './compat.mjs';

const $ = selector => document.querySelector(selector);
const dialog = $('#panel');
let canvas = $('#world');
const sceneLabels = $('#world-labels');
const board = $('#map');
const mapDot = document.createElement('span');
mapDot.className = 'map-dot';
mapDot.setAttribute('aria-hidden', 'true');
const input = new Set();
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
if (!local || import.meta.env?.DEV) threeModule = import('./three.mjs').catch(() => null);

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
  input.clear();
  $('#panel-title').textContent = title;
  const body = $('#panel-body');
  body.replaceChildren();
  fill(body);
  if (!dialog.open) dialog.showModal();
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
    if (Math.hypot(motion.x + 3.6, motion.z + 2) < 2.45) return { id: 'bed', name: 'Bed' };
    if (Math.hypot(motion.x - 3.7, motion.z + 2) < 1.9) return { id: 'wash', name: 'Wash station' };
    if (data.player.chair && Math.hypot(motion.x - 3.5, motion.z - .3) < 1.45) return { id: 'chair', name: 'Reading chair' };
    if (Math.hypot(motion.x, motion.z - .2) < 1.65) return { id: 'lease', name: 'Lease desk' };
    return null;
  }
  if (Math.abs(motion.x) < 2.8 && motion.z > -2 && motion.z < .65) {
    return { id: current, name: city.find(site => site.id === current).object };
  }
  return null;
}

async function transact(type, details = {}, success = '') {
  if (busy) return false;
  busy = true;
  const before = data?.player;
  try {
    data = await api('/api/action', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type, key: crypto.randomUUID(), ...details }),
    });
    if (!before || before.inside !== data.player.inside) {
      if (data.player.inside) {
        outsideEntrance = city.find(site => site.id === data.player.inside);
        Object.assign(motion, { x: 0, z: 3.2, orbit: 0 });
      } else if (outsideEntrance) {
        Object.assign(motion, { x: outsideEntrance.x, z: outsideEntrance.z + 3.7, orbit: 0 });
      }
    }
    if (!before || ['buy', 'rent', 'story', 'enter', 'leave'].includes(type)) refreshScene();
    updateHud();
    if (before?.job && !data.player.job && type === 'work') success = 'Shift complete. Your wages are in your wallet.';
    message(success);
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
    refreshScene(true);
  });
  bindCamera();
}

async function refreshScene(forceCompatibility = false) {
  const current = ++revision;
  const player = data.player;
  scene = buildScene(player);
  render?.dispose();
  render = null;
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
  venue = id;
  const player = data.player;
  const today = data.city;
  const job = player.job;
  const title = ({ bed: 'Bed', wash: 'Wash station', chair: 'Reading chair', lease: 'Juniper Apartments' })[id]
    ?? city.find(site => site.id === id).name;
  open(title, body => {
    const add = (label, type, args, success) => body.append(button(label, () => transact(type, args, success)));
    const paragraph = text => body.append(node('p', text));
    if (job?.kind === 'delivery' && job.target === id) add('Hand over the parcel', 'work');
    if (id === 'cafe') {
      if (job?.kind === 'cafe') {
        const recipe = recipes[dayIndex(today.day) % recipes.length];
        paragraph('Today’s order: ' + recipe.join(' → '));
        paragraph('Ingredients added: ' + (job.steps.join(', ') || 'none'));
        for (const item of ['bread', 'cheese', 'tomato']) add(item, 'work', { item });
      } else if (!job && !player.completed.includes('cafe')) add('Take café shift · 16 LC', 'job', { kind: 'cafe' });
      if (player.spoke !== today.day) add('Talk to Nia', 'visit', {}, 'Spent time with Nia.');
      if (player.story === 'overdue') {
        paragraph('The gold jacket renewal is overdue. Nia asks about the invoice.');
        add('Return the jacket and tell Nia', 'story', { choice: 'return' }, 'Nia appreciated your honesty.');
        add('Keep up appearances', 'story', { choice: 'keep' }, 'Nia changed the subject.');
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
    }
    if (id === 'press') {
      chronicle(body);
      body.append(button('Read the experience archive', () => {
        venue = null;
        open('Experience Archive', archive => {
          archive.append(node('p', 'The window display · Fictional city story'),
            node('p', 'A delivery rider hired a velvet coat for a portrait and returned it the same evening. The exchange gave her enough money for a month of bus fares.'),
            node('p', 'Late shift · Fictional city story'),
            node('p', 'A café trainee started arranging ingredients by order of use. The kitchen adopted the habit after the lunch rush.'));
        });
      }));
    }
    if (id === 'depot' && job) add('Cancel active shift', 'cancel', {}, 'Shift canceled.');

    if (job && id === 'depot') add('End shift early', 'cancel');
    if (!body.children.length) paragraph('The counter has closed for today. Try the other workplaces.');
  });
}

function chronicle(body) {
  body.append(node('p', data.city.day), node('h3', data.city.headline),
    node('p', data.city.shifts + ' completed shifts have been recorded today.'),
    node('p', 'The current ballot funds tomorrow’s market meals or parcel wages.'));
}

function interact() {
  const candidate = context();
  if (!candidate || dialog.open) return;
  if (candidate.id === 'exit') transact('leave');
  else if (!data.player.inside) transact('enter', { site: candidate.id });
  else showVenue(candidate.id);
}

function phone() {
  venue = null;
  open('Your phone', body => {
    const player = data.player;
    const tabs = node('nav');
    const detail = node('section');
    const pages = {
      Today: () => {
        chronicle(detail);
        detail.append(node('p', player.job?.kind === 'delivery'
          ? 'Active parcel: ' + city.find(site => site.id === player.job.target).name
          : player.completed.length ? 'Shifts finished today: ' + player.completed.join(', ') : 'Take a shift at the depot or Sunbeam Café.'));
      },
      Journal: () => {
        player.journal.forEach(entry => detail.append(node('p', entry)));
        if (player.xp > 0 || player.story) detail.append(button('Preview a shareable story', () => {
          open('Share your Switchyard story', preview => {
            const summary = player.story === 'resolved'
              ? 'I returned a rented jacket and told a friend the truth in Switchyard Stories.'
              : 'I completed ' + (player.skills.cafe + player.skills.delivery + player.skills.sorting) +
                ' shifts in Switchyard Stories and started making a life in Juniper Square.';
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
      Profile: () => detail.append(node('p', 'Aspiration: ' + player.aspiration),
        node('p', 'Clout ' + player.clout + ' / Credibility ' + player.credibility + ' / Nia’s trust ' + player.trust),
        node('p', 'Experience ' + player.xp + ' / Savings ' + player.savings + ' LC')),
      Ledger: () => player.ledger.length ? player.ledger.forEach(entry => detail.append(node('p',
        entry.day + ' / ' + entry.label + ' / ' + (entry.amount > 0 ? '+' : '') + entry.amount + ' LC')))
        : detail.append(node('p', 'Your ledger is empty.')),
      Settings: () => {
        detail.append(node('p', 'Your Reddit account ID connects you to this fictional save. Your private balance, journal, and needs are visible only to you in game. LifeCoins have no monetary value.'));
        detail.append(node('p', 'Use WASD, arrow keys or the on-screen controls. Drag to rotate the 3D camera.'));
        const state = node('p', motion.reducedMotion ? 'Reduced motion enabled' : 'Reduced motion disabled');
        detail.append(button('Toggle reduced motion', () => {
          motion.reducedMotion = !motion.reducedMotion;
          state.textContent = motion.reducedMotion ? 'Reduced motion enabled' : 'Reduced motion disabled';
        }), state);
        detail.append(button('Delete save…', () => open('Delete your save?', confirmation => {
          confirmation.append(node('p', 'This removes your character and personal history.'), button('Permanently delete', async () => {
            try { await api('/api/player', { method: 'DELETE' }); location.reload(); }
            catch (error) { confirmation.append(node('p', error.message)); }
          }));
        })));
      },
    };
    for (const [label, show] of Object.entries(pages)) tabs.append(button(label, () => { detail.replaceChildren(); show(); }));
    body.append(tabs, detail);
    pages.Today();
  });
}

function onboarding() {
  const start = $('#start');
  start.replaceChildren(node('h1', 'Make yourself at home'), node('p', 'Choose who you’ll be in Switchyard.'));
  const form = node('form');
  function select(label, key, options) {
    const wrap = node('label', label);
    const control = node('select');
    control.name = key;
    options.forEach((value, index) => {
      const item = node('option', value);
      item.value = index;
      control.append(item);
    });
    wrap.append(control);
    form.append(wrap);
  }
  select('Nickname', 'nickname', names);
  select('Background', 'background', backgrounds);
  select('Skin tone', 'skin', skins.map((_, index) => 'Tone ' + (index + 1)));
  select('Outfit', 'outfit', ['Juniper', 'Clay', 'Iris', 'Ochre']);
  select('Hair', 'hair', ['Crop', 'Quiff', 'Cloud']);
  select('Aspiration', 'aspiration', aspirations);
  const submit = node('button', 'Move in');
  form.append(submit);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, Number(value)]));
    fields.name = names[fields.nickname];
    delete fields.nickname;
    fields.background = backgrounds[fields.background];
    fields.aspiration = aspirations[fields.aspiration];
    fields.skin = skins[fields.skin];
    fields.outfit = outfits[fields.outfit];
    submit.disabled = true;
    if (await transact('create', fields)) begin();
    else submit.disabled = false;
  });
  start.append(form);
}

function begin() {
  $('#start').hidden = true;
  $('.hud').hidden = false;
  $('.movement').hidden = false;
  $('#needs').hidden = false;
  updateHud();
  if (!render) refreshScene();
  message('Walk to a door. Press E or tap the interaction prompt.');
}

function bindCamera() {
  let pointer;
  canvas.addEventListener('pointerdown', event => {
    pointer = { id: event.pointerId, x: event.clientX };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    motion.orbit -= (event.clientX - pointer.x) * .009;
    pointer.x = event.clientX;
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => pointer = null);
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    motion.zoom = Math.max(.72, Math.min(1.65, motion.zoom + Math.sign(event.deltaY) * .08));
  }, { passive: false });
}

const keys = { arrowup: 'w', arrowleft: 'a', arrowdown: 's', arrowright: 'd' };
window.addEventListener('keydown', event => {
  if (!data?.player || dialog.open || event.target.matches?.('input,select')) return;
  const key = keys[event.key.toLowerCase()] ?? event.key.toLowerCase();
  if ('wasd'.includes(key) && key.length === 1) {
    event.preventDefault();
    input.add(key);
  }
  if (key === 'e') interact();
});
window.addEventListener('keyup', event => input.delete(keys[event.key.toLowerCase()] ?? event.key.toLowerCase()));
window.addEventListener('blur', () => input.clear());
for (const control of document.querySelectorAll('[data-move]')) {
  const key = control.dataset.move;
  control.addEventListener('pointerdown', event => {
    control.setPointerCapture(event.pointerId);
    input.add(key);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) control.addEventListener(type, () => input.delete(key));
}
$('#phone').addEventListener('click', phone);
$('#close').addEventListener('click', close);
dialog.addEventListener('close', () => venue = null);
$('#interact').addEventListener('click', interact);

for (const site of city) {
  const mark = node('span', site.name.split(' ')[0]);
  mark.style.left = (site.x + 25) * 2 + '%';
  mark.style.top = (site.z + 27) / 54 * 100 + '%';
  board.append(mark);
}
board.append(mapDot);

let last = performance.now();
const started = last;
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  if (render && data?.player) {
    const player = data.player;
    const inside = Boolean(player.inside);
    const dx = Number(input.has('d')) - Number(input.has('a'));
    const dz = Number(input.has('s')) - Number(input.has('w'));
    const speed = (player.bike && !inside ? 8.4 : 5) * dt / (dx && dz ? Math.SQRT2 : 1);
    const cos = Math.cos(motion.orbit);
    const sin = Math.sin(motion.orbit);
    const x = (dx * cos + dz * sin) * speed;
    const z = (dz * cos - dx * sin) * speed;
    const permitted = (px, pz) => Math.abs(px) < (inside ? 6.32 : 25) && Math.abs(pz) < (inside ? 6.08 : 27) &&
      !scene.colliders.some(box => Math.abs(px - box.x) < box.w / 2 + .29 && Math.abs(pz - box.z) < box.d / 2 + .29);
    motion.moving = Boolean(x || z) && !dialog.open;
    if (motion.moving) {
      if (permitted(motion.x + x, motion.z)) motion.x += x;
      if (permitted(motion.x, motion.z + z)) motion.z += z;
      motion.angle = Math.atan2(x, z);
    }
    const labels = render.draw(motion, (now - started) / 1000);
    labels.forEach((label, index) => {
      const item = sceneLabels.children[index];
      if (!item) return;
      item.hidden = Boolean(label.hidden);
      item.style.transform = 'translate(' + label.x + 'px,' + label.y + 'px) translate(-50%,-50%)';
    });
    mapDot.style.left = (motion.x + 25) * 2 + '%';
    mapDot.style.top = (motion.z + 27) / 54 * 100 + '%';
    const closest = context();
    const prompt = $('#interact');
    prompt.hidden = !closest;
    if (closest) {
      const text = (closest.id === 'exit' ? 'Exit to ' : player.inside ? 'Use ' : 'Enter ') + closest.name + ' [E]';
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
document.addEventListener('visibilitychange', refreshPublicCity);
