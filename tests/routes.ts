import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** Every built page, discovered from dist/ so new pages are tested automatically. */
export function builtRoutes(dist = 'dist'): string[] {
  if (!existsSync(dist)) throw new Error('Run `npm run build` first.');
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.html')) {
        const rel = relative(dist, p).split(sep).join('/');
        if (rel === 'index.html') out.push('/');
        else if (rel.endsWith('/index.html')) out.push('/' + rel.slice(0, -'index.html'.length));
        else out.push('/' + rel.replace(/\.html$/, ''));
      }
    }
  };
  walk(dist);
  return out.sort();
}
