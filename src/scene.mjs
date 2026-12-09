import { city } from './map.mjs';

export const room = { x: 0, z: 0, w: 14, d: 13 };
const box = (x, y, z, w, h, d, color, shape = 'box') => ({ x, y, z, w, h, d, color, shape });
const sign = (x, z, label, y = 0) => ({ x, z, label, y });

export function buildScene(player) {
  const objects = [];
  const labels = [];
  const colliders = [];
  const add = (...args) => objects.push(box(...args));
  const block = (x, z, w, d) => colliders.push({ x, z, w, d });
  const tree = (x, z) => {
    add(x, .7, z, .24, 1.4, .24, '#785647');
    add(x, 1.8, z, 1.7, 2.2, 1.6, '#497d5c', 'crown');
    add(x + .48, 1.5, z, .85, 1.1, .9, '#669563', 'crown');
    block(x, z, .35, .35);
  };

  if (!player.inside) {
    add(0, -.25, 0, 64, .5, 65, '#9fae72');
    add(0, -.06, 0, 6.6, .16, 58, '#697978');
    add(0, -.06, 0, 48, .16, 6.2, '#697978');
    add(0, .05, 0, 9, .14, 8, '#d6bb8b');
    add(0, .07, 0, 8.7, .07, 7.7, '#dfcca5');
    add(0, .14, 0, 2.5, .25, 2.5, '#eaead0', 'cylinder');
    add(0, .31, 0, 2.12, .12, 2.12, '#6dadb2', 'cylinder');
    add(0, .91, 0, .34, 1.2, .34, '#eee5c8', 'cylinder');
    add(0, 1.5, 0, 1.15, .23, 1.15, '#d8e6d4', 'cylinder');
    block(0, 0, 2.45, 2.45);
    for (let x = -20; x <= 20; x += 4) {
      if (Math.abs(x) < 6) continue;
      add(x, .028, 0, 1.25, .02, .085, '#e5cf9d');
    }
    for (let z = -26; z <= 26; z += 4) {
      if (Math.abs(z) < 6) continue;
      add(0, .028, z, .085, .02, 1.2, '#e5cf9d');
    }
    for (const site of city) {
      const { x, z, color } = site;
      add(x, .01, z + 1, 10.1, .12, 9.5, '#d7c7a6');
      add(x, .04, z > 0 ? z - 4 : z + 4, 2, .09, 6, '#d7c7a6');
      add(x, 1.9, z, 7.6, 3.8, 4.8, color);
      add(x, 3.85, z, 8.1, .25, 5.2, '#f6ddb1');
      add(x, 4.23, z, 7.95, .66, 5.15, color, 'roof');
      add(x, 3.11, z + 2.45, 7.6, .12, .13, '#f4e3bc');
      add(x, .83, z + 2.48, 1.26, 1.66, .18, '#304d47');
      add(x + .4, .88, z + 2.59, .08, .08, .08, '#efd184');
      for (const offset of [-2.65, -1.55, 1.55, 2.65]) {
        add(x + offset, 1.83, z + 2.48, .88, 1.2, .15, '#fff0c9');
        add(x + offset, 1.88, z + 2.57, .68, .91, .1, '#526f75');
        add(x + offset, 1.86, z + 2.63, .74, .07, .06, '#f4e3bc');
        add(x + offset, 1.86, z + 2.63, .055, .96, .06, '#f4e3bc');
      }
      for (const offset of [-3.1, 3.1]) {
        add(x + offset, .24, z + 3.12, .95, .48, .62, '#977354');
        add(x + offset, .56, z + 3.12, .84, .36, .55, '#739756', 'crown');
      }
      add(x, .055, z + 3.15, 1.3, .1, .46, '#f0c567');
      if (site.id === 'arcade') {
        for (const side of [-1, 1]) {
          add(x + side * 3.2, 4.75, z, .7, .7, .7, '#f5c45c', 'crown');
          add(x + side * 2.9, .75, z + 3.55, 1.15, 1.3, .7, '#4f426e');
          add(x + side * 2.9, 1.3, z + 3.94, .82, .55, .07, '#f5c45c');
        }
      }
      if (site.id === 'commons') {
        for (const side of [-1, 1]) {
          add(x + side * 3, .35, z + 3.6, 1.6, .7, 1.2, '#a4714f');
          add(x + side * 3, .78, z + 3.6, 1.4, .22, 1, '#5d9365', 'crown');
        }
      }
      labels.push(sign(x, z + 2.8, site.name, 3.7));
      block(x, z, 7.6, 4.8);
    }
    for (const [x, z] of [[-19,-13],[-19,12],[19,-13],[19,12],[-7,-16],[7,-16],[-7,20],[7,20],[-20,2],[20,2],[-5,5],[5,5]]) tree(x, z);
    for (const [x, z] of [[-4.7,-4.6],[4.7,-4.6],[-4.7,4.6],[4.7,4.6],[-5,-12],[5,12]]) {
      add(x, 1.28, z, .12, 2.56, .12, '#384c47');
      add(x, 2.64, z, .38, .29, .38, '#f8da93');
    }
  } else {
    const site = city.find(location => location.id === player.inside);
    add(0, -.21, 0, 14, .42, 13, player.inside === 'home' && player.rented ? '#d9b28a' : '#bca280');
    add(0, 1.4, -6.35, 14, 2.8, .25, site.color);
    add(-6.9, 1.25, 0, .22, 2.5, 13, site.color);
    add(6.9, .38, 0, .22, .76, 13, site.color);
    for (let x = -6; x < 7; x++) add(x, .009, 0, .025, .012, 12.8, '#aa9476');
    add(0, .025, -.9, 5.5, .04, 4, '#eac28c');
    for (const x of [-4, 0, 4]) {
      add(x, 1.65, -6.18, 2, 1.35, .12, '#fff0cb');
      add(x, 1.65, -6.09, 1.72, 1.08, .08, '#7fa5a7');
      add(x, 1.65, -6.01, .08, 1.12, .07, '#fff0cb');
    }
    add(0, .035, 5.8, 1.65, .06, .75, '#59705c');
    labels.push(sign(0, 5.82, 'Street', .55));
    if (player.inside === 'home') {
      add(0, .045, .1, 1.7, .05, 1.7, '#809778');
      labels.push(sign(0, .1, 'Lease desk', .12));
      add(-3.6, .27, -2.6, 2.3, .54, 3, '#745641');
      add(-3.6, .58, -2.6, 2.19, .26, 2.9, '#f4e5be');
      add(-3.6, .77, -3.56, 1.63, .23, .52, '#fff4d9');
      add(-3.6, .76, -2.11, 2.24, .14, 1.65, '#6f8ea5');
      block(-3.6, -2.6, 2.3, 3);
      labels.push(sign(-3.6, -2, 'Bed', 1.2));
      add(3.7, .55, -3, 2.6, 1.1, 1.2, '#7f9e88');
      add(3.7, 1.16, -3, 2.72, .13, 1.35, '#f3e0b6');
      add(3.7, 1.24, -3, .65, .05, .54, '#6b8385');
      block(3.7, -3, 2.6, 1.2);
      labels.push(sign(3.7, -3, 'Wash station', 1.85));
      add(-5.98, .85, 2.25, .5, 1.7, 1.2, '#775c47');
      add(-5.69, 1.12, 2.25, .1, 1.04, .73, '#8bb8b6');
      block(-5.98, 2.25, .5, 1.2);
      labels.push(sign(-5.65, 2.25, 'Wardrobe mirror', 1.95));
      if (player.chair) {
        add(3.5, .45, .3, 1.28, .9, 1.14, '#b95e43');
        add(3.5, 1, -.16, 1.28, 1.1, .32, '#b95e43');
        block(3.5, .3, 1.28, 1.14);
        labels.push(sign(3.5, .3, 'Reading chair', 1.65));
      }
    } else {
      add(0, .53, -2.3, 5, 1.06, 1.1, site.color);
      add(0, 1.095, -2.3, 5.15, .14, 1.29, '#f7e1b3');
      block(0, -2.3, 5, 1.1);
      labels.push(sign(0, -1.65, site.object, 1.6));
      if (site.id === 'cafe') {
        add(-1.5, .57, -3.4, .48, 1.14, .36, '#405a8b');
        add(-1.5, 1.34, -3.4, .49, .47, .42, '#995b43', 'crown');
        labels.push(sign(-1.5, -3.4, 'Nia', 1.93));
      }
      if (site.id === 'market' || site.id === 'depot') {
        ['#dc8a54', '#7e9a70', '#7393ab'].forEach((color, index) => add((index - 1) * 1.06, 1.36, -2.34, .63, .4, .57, color));
      }
      if (site.id === 'hall' || site.id === 'press') {
        add(0, 1.45, -2.3, .82, .57, .64, '#4e7765');
        add(0, 1.75, -2.3, .84, .07, .65, '#f3d297');
      }
      if (site.id === 'arcade') {
        for (const x of [-4.5, 4.5]) {
          add(x, .78, -2.4, 1.15, 1.55, 1.1, '#4f426e');
          add(x, 1.12, -1.82, .88, .72, .06,
            player.roles?.daily?.gamer === player.day ? '#73c9a6' : '#f3bd65');
          add(x, .72, -1.78, .58, .08, .36, '#d9d3b6');
          block(x, -2.4, 1.15, 1.1);
        }
        add(0, 2.35, -6.1, 3.8, .5, .12, '#f3bd65');
        labels.push(sign(-4.5, -1.8, 'Arcade cabinet', 1.95));
      }
      if (site.id === 'commons') {
        for (const x of [-4.6, 4.6]) {
          add(x, .38, -2.8, 1.55, .76, 1.55, '#9a6c49');
          add(x, .84, -2.8, 1.38, .3, 1.38, '#6d9d64', 'crown');
          block(x, -2.8, 1.55, 1.55);
        }
        add(0, 2.1, -6.1, 3.1, 2.1, .12, '#d7c38d');
        add(0, 2.1, -6.01, 2.7, 1.65, .08, '#f0e2b7');
        add(0, 3.25, -6.1, .28, .55, .28,
          player.roles?.daily?.organizer === player.day ? '#f6d37b' : '#739884', 'crown');
        labels.push(sign(0, -6, 'Community noticeboard', 3.2));
      }
    }
  }
  return { objects, labels, colliders };
}

export function avatar(player) {
  const skin = player.skin;
  const outfit = player.showpiece ? '#e6b642' : player.outfit;
  const parts = [
    ['torso', box(0, .98, 0, .63, .61, .37, outfit)],
    ['head', box(0, 1.52, 0, .55, .49, .49, skin, 'crown')],
    ['eyes', box(-.105, 1.56, .226, .055, .05, .046, '#362e28')],
    ['eyes', box(.105, 1.56, .226, .055, .05, .046, '#362e28')],
    ['leftArm', box(-.42, 1.04, 0, .2, .53, .22, outfit)],
    ['rightArm', box(.42, 1.04, 0, .2, .53, .22, outfit)],
    ['leftLeg', box(-.17, .47, 0, .23, .55, .26, '#374647')],
    ['rightLeg', box(.17, .47, 0, .23, .55, .26, '#374647')],
    ['leftLeg', box(-.17, .16, .07, .25, .14, .4, '#f1dbb0')],
    ['rightLeg', box(.17, .16, .07, .25, .14, .4, '#f1dbb0')],
  ];
  const hair = (x, y, z, w, h, d) => ['hair', box(x, y, z, w, h, d, '#3d3029', 'crown')];
  if (player.hair === 3) parts.push(hair(-.1, 1.75, .04, .51, .17, .49), hair(.19, 1.68, -.05, .24, .26, .46));
  else if (player.hair === 4) parts.push(hair(-.21, 1.78, -.08, .26, .31, .29), hair(.21, 1.78, -.08, .26, .31, .29), hair(0, 1.73, -.025, .49, .13, .46));
  else if (player.hair !== 5) parts.push(hair(0, 1.74, -.025, .57, .12 + .075 * (player.hair ?? 0), .51));
  const detail = (x, y, z, w, h, d, color) => parts.push(['detail', box(x, y, z, w, h, d, color)]);
  if (player.face === 1) detail(0, 1.435, .273, .115, .028, .023, '#71473f');
  if (player.face === 2) for (const x of [-.16, -.12, .12, .16]) detail(x, 1.48, .258, .024, .023, .024, '#965f46');
  if (player.accessory === 1) {
    for (const x of [-.105, .105]) {
      for (const dy of [-.055, .055]) detail(x, 1.56 + dy, .258, .151, .019, .032, '#41373d');
      for (const dx of [-.065, .065]) detail(x + dx, 1.56, .258, .02, .108, .032, '#41373d');
    }
    detail(0, 1.56, .258, .07, .02, .032, '#41373d');
  }
  if (player.accessory === 2) detail(0, 1.315, .176, .38, .11, .11, '#b24c42');
  if (player.accessory === 3) {
    detail(-.20, 1.15, .197, .092, .092, .033, '#efd178');
    detail(-.20, 1.15, .216, .042, .042, .015, '#734d43');
  }
  return parts;
}
