import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { brand } from '../src/brand.mjs';

const { green, cream, yellow, ink } = brand.colors;
const mark = `<rect x="2" y="2" width="60" height="60" rx="13" fill="${green}"/>
<path d="M13 30V22l9-8 10 8 10-8 9 8v8M32 24v25M13 35q10-4 19 4 9-8 19-4v10q-10-4-19 4-9-8-19-4z" fill="none" stroke="${cream}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M22 23v5m20-5v5" stroke="${yellow}" stroke-width="3.5" stroke-linecap="round"/>`;
const wrap = (dimensions, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${dimensions}" role="img" aria-label="${brand.name}">\n${body}\n</svg>\n`;
const wordmark = (background, foreground) => wrap('0 0 648 150',
  `<rect width="648" height="150" rx="20" fill="${background}"/>
<g transform="translate(22 21) scale(1.7)">${mark}</g>
<text x="155" y="96" fill="${foreground}" font-family="Georgia,serif" font-size="64" font-weight="bold">${brand.name}</text>`);
const cover = (await readFile('public/cover.svg', 'utf8')).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const social = wrap('0 0 1200 630', `
<svg x="390" y="0" width="810" height="630" viewBox="0 0 960 680" preserveAspectRatio="xMidYMid slice">${cover}</svg>
<path fill="${cream}" d="M0 0h445v630H0z"/>
<g transform="translate(53 79) scale(1.2)">${mark}</g>
<text x="52" y="254" fill="${ink}" font-family="Georgia,serif" font-size="82" font-weight="bold">${brand.name.split(' ')[0]}</text>
<text x="52" y="333" fill="${ink}" font-family="Georgia,serif" font-size="82" font-weight="bold">${brand.name.split(' ').slice(1).join(' ')}</text>
<text x="56" y="413" fill="${ink}" font-family="Georgia,serif" font-size="27">${brand.tagline.split('. ')[0]}.</text>
<text x="56" y="453" fill="${ink}" font-family="Georgia,serif" font-size="27">${brand.tagline.split('. ').slice(1).join('. ')}</text>`);
await Promise.all([
  writeFile('public/icon.svg', wrap('0 0 64 64', mark)),
  writeFile('public/wordmark.svg', wordmark(cream, ink)),
  writeFile('public/wordmark-dark.svg', wordmark(ink, cream)),
  writeFile('assets/social-preview.svg', social),
]);

for (const [source, output, width] of [
  ['public/icon.svg', 'public/icon.png', '256'],
  ['public/icon.svg', 'assets/devvit-icon.png', '1024'],
  ['public/wordmark.svg', 'public/wordmark.png', '648'],
  ['public/wordmark-dark.svg', 'public/wordmark-dark.png', '648'],
  ['assets/social-preview.svg', 'public/social-preview.png', '1200'],
]) {
  const result = spawnSync('inkscape', [source, '--export-filename=' + output, '--export-width=' + width], { stdio: 'inherit' });
  if (result.error || result.status !== 0) throw result.error ?? new Error('Export failed: ' + source);
}
