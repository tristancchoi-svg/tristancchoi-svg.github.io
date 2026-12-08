import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoutes } from './routes';

const htmlFile = (route: string) =>
  join('dist', route === '/' ? 'index.html' : route.endsWith('/') ? `${route}index.html` : `${route}.html`);

const banned: [RegExp, string][] = [
  [/TODO/, 'TODO'],
  [/placeholder/i, 'placeholder'],
  [/example\.(com|org)/i, 'example domain'],
  [/lorem/i, 'lorem'],
  [/fonts\.(googleapis|gstatic)\.com|use\.typekit|fonts\.bunny/i, 'external font service'],
];

for (const route of builtRoutes()) {
  test(`content: ${route}`, async ({ page }) => {
    const html = readFileSync(htmlFile(route), 'utf8');
    for (const [re, label] of banned) expect(html, `${label} in ${route}`).not.toMatch(re);

    await page.goto(route);
    // Exactly one h1, plus title / description / canonical.
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(5);

    // The OG image named in the head was generated.
    const og = await page.locator('head meta[property="og:image"]').getAttribute('content');
    expect(existsSync(join('dist', new URL(og!).pathname)), `og image for ${route}`).toBe(true);

    // Heading levels never skip (h2 → h4).
    const levels = await page.$$eval('h1,h2,h3,h4,h5,h6', (hs) => hs.map((h) => Number(h.tagName[1])));
    for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!, `heading skip on ${route}`).toBeLessThanOrEqual(1);

    // Every image has alt text (empty alt only for decorative thumbnails next to a text link).
    const missingAlt = await page.$$eval('img:not([alt])', (els) => els.length);
    expect(missingAlt).toBe(0);

    // Colour rules: no orange text anywhere; no white text on an orange background.
    const offenders = await page.evaluate(() => {
      const ORANGE = 'rgb(255, 99, 25)';
      const out: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const t = walker.currentNode as Text;
        if (!t.textContent?.trim()) continue;
        const el = t.parentElement!;
        const cs = getComputedStyle(el);
        if (cs.color === ORANGE) out.push(`orange text: "${t.textContent.trim().slice(0, 30)}"`);
        let bgEl: Element | null = el;
        let bg = 'rgba(0, 0, 0, 0)';
        while (bgEl && (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) {
          bg = getComputedStyle(bgEl).backgroundColor;
          bgEl = bgEl.parentElement;
        }
        if (bg === ORANGE && cs.color === 'rgb(255, 255, 255)') out.push(`white on orange: "${t.textContent.trim().slice(0, 30)}"`);
      }
      return out;
    });
    expect(offenders).toEqual([]);
  });
}

test('no external requests for fonts or scripts', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost')) external.push(r.url());
  });
  for (const route of builtRoutes()) await page.goto(route);
  expect(external).toEqual([]);
});

test('optional fields are hidden while empty', async ({ page }) => {
  const cfg = readFileSync('src/config/site.ts', 'utf8');
  await page.goto('/about/');
  if (/email: ''/.test(cfg)) await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  if (/linkedinUrl: ''/.test(cfg)) await expect(page.locator('a[href*="linkedin.com"]')).toHaveCount(0);
  await page.goto('/building/');
  if (/goldfishUrl: ''/.test(cfg)) await expect(page.locator('main a')).toHaveCount(0);
});
