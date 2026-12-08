/**
 * Link check of the built site (dist/). Internal links are checked as files; external ones over HTTP.
 * Skipped: the site's own absolute URLs (canonical/OG tags point at production, which may not be
 * deployed yet; their local equivalents are checked) and LinkedIn (blocks bots with 999).
 * Private repos: add their URLs to SKIP_PRIVATE.
 */
import { LinkChecker } from 'linkinator';
import { SITE_URL } from '../src/config/site.ts';

const SKIP_PRIVATE: string[] = [];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const checker = new LinkChecker();
const result = await checker.check({
  path: './dist',
  recurse: true,
  retry: true,
  linksToSkip: [`^${esc(SITE_URL)}`, '^https://(www\\.)?linkedin\\.com', ...SKIP_PRIVATE.map((u) => `^${esc(u)}`)],
});
const broken = result.links.filter((l) => l.state === 'BROKEN');
for (const l of broken) console.error(`BROKEN [${l.status}] ${l.url}  (on ${l.parent})`);
console.log(`${result.links.length} links scanned, ${broken.length} broken.`);
process.exit(result.passed ? 0 : 1);
