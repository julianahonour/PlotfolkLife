export const brand = Object.freeze({
  name: 'Plotfolk Life',
  internalName: 'Threadville',
  appDisplayName: 'Plotfolk Life',
  appSlug: 'plotfolk-life',
  tagline: 'Everyone has a story. Live yours.',
  statement: 'Live a life. Create a story. Shape a community.',
  description: 'Work, make friends and shape the future of your neighborhood in a 3D life simulation.',
  colors: Object.freeze({ cream: '#fff2d4', ink: '#213a32', green: '#29594a', yellow: '#f2bd55' }),
  assets: Object.freeze({
    icon: './icon.svg', iconPng: './icon.png', cover: './cover.svg',
    wordmark: './wordmark.svg', wordmarkDark: './wordmark-dark.svg',
    wordmarkPng: './wordmark.png', wordmarkDarkPng: './wordmark-dark.png',
    socialPreview: './social-preview.png',
  }),
});

export function applyBrand(page) {
  page.title = brand.appDisplayName;
  for (const [role, value] of Object.entries(brand.colors)) page.documentElement.style.setProperty('--' + role, value);
  for (const element of page.querySelectorAll('[data-brand-name]')) element.textContent = brand.name;
  for (const element of page.querySelectorAll('[data-brand-tagline]')) element.textContent = brand.tagline;
  for (const element of page.querySelectorAll('img[data-brand-icon]')) element.src = brand.assets.icon;
  for (const element of page.querySelectorAll('[data-brand-cover]')) element.src = brand.assets.cover;
  page.querySelector('link[rel=icon]')?.setAttribute('href', brand.assets.icon);
  page.querySelector('meta[name=description]')?.setAttribute('content', brand.description);
}
