import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { ImageMetadata } from 'astro';

/** True when Tristan has dropped `public/cv.pdf` into the repo. */
export const hasCv = existsSync(join(process.cwd(), 'public', 'cv.pdf'));

const headshots = import.meta.glob<{ default: ImageMetadata }>('/src/assets/headshot.{jpg,jpeg,png,webp}', {
  eager: true,
});
/** The headshot image if `src/assets/headshot.*` exists, else undefined. */
export const headshot: ImageMetadata | undefined = Object.values(headshots)[0]?.default;
