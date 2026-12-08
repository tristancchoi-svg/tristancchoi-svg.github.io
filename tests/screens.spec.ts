import { test } from '@playwright/test';
import { builtRoutes } from './routes';

const widths = [375, 768, 1440];
const slug = (r: string) => (r === '/' ? 'home' : r.replace(/^\/|\/$/g, '').replace(/\//g, '_'));

for (const route of builtRoutes()) {
  for (const w of widths) {
    test(`screenshot ${route} @${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `qa/screenshots/${slug(route)}-${w}.png`, fullPage: true });
    });
  }
}
