/**
 * Regenerate the favicon set in public/. Run with: npm run icons
 * favicon.svg (outlined text), favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png.
 */
import { writeFileSync } from 'node:fs';
import { faviconSvg, pngFromSvg } from '../src/lib/og.ts';

const svg = await faviconSvg();
writeFileSync('public/favicon.svg', svg);
for (const [name, size] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
] as const) {
  writeFileSync(`public/${name}`, pngFromSvg(svg, size));
}
console.log('icons written to public/');
