import { applyBrand } from './brand.mjs';

applyBrand(document);
const button = document.querySelector('#play');
button.addEventListener('click', async event => {
  if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
    location.href = './game.html';
    return;
  }
  try {
    const { requestExpandedMode } = await import('@devvit/web/client');
    await requestExpandedMode(event, 'game');
  } catch {
    document.querySelector('#headline').textContent = 'The city could not open. Tap Enter the city to retry.';
  }
});

fetch('/api/init').then(response => response.ok ? response.json() : null).then(data => {
  if (!data) return;
  document.querySelector('#headline').textContent = data.city.headline + ' · Today: vote for meal funding or a delivery stipend.';
  if (data.player) button.textContent = 'Continue your life';
}).catch(() => {});
