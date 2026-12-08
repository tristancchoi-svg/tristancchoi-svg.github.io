# tristan-site

Source for **https://tristancchoi-svg.github.io**, Tristan Choi's personal site.

Static [Astro](https://astro.build/) site, plain CSS, no client-side JavaScript, no analytics.
Every push to `main` runs the QA suite and, if it passes, deploys to GitHub Pages.

## Run it locally

Needs Node 22.23+ (24 recommended).

```bash
npm ci
npm run dev        # http://localhost:4321, live reload
npm run build      # static site into dist/
npm run preview    # serve dist/ (add --background to keep your terminal)
```

## Quality checks

```bash
npx playwright install chromium   # once
npm run qa                        # everything CI runs, in order
```

| Script | What it checks |
| --- | --- |
| `npm run check` | `astro check`: TypeScript and Astro diagnostics |
| `npm run test:e2e` | Playwright: placeholder strings, one `h1`, heading order, alt text, no orange text or white-on-orange, no external requests, empty optional fields hidden, OG image exists; plus an axe-core scan (WCAG 2.2 AA + best practice) of every page at 375 and 1440 px |
| `npm run test:screens` | Full-page screenshots of every page at 375 / 768 / 1440 px into `qa/screenshots/` (gitignored) |
| `npm run test:links` | Link check of `dist/` (`scripts/check-links.ts`) |
| `npm run test:lhci` | Lighthouse CI (mobile profile): Performance, Accessibility, Best Practices and SEO all ≥ 95 on Home and the first project page (Research while no project is published) |

Pages are discovered from `dist/`, so a new page is tested without touching the tests.

## Edit your details

Everything personal lives in **`src/config/site.ts`**. Optional fields hide their UI while empty:

| Field | Shows up |
| --- | --- |
| `email` | Footer contact list |
| `linkedinUrl` | Footer contact list, and `sameAs` in the JSON-LD |
| `goldfishUrl` | Link on the Building page |

Files that switch features on when they exist:

- `public/cv.pdf`: a "Download my CV" link on About.
- `src/assets/headshot.jpg` (or `.png` / `.webp`): a photo on About, resized by Astro.

Page copy is in `src/pages/*.astro` (Home is `index.astro`).

## Add or publish a project

Each project is a Markdown file in `src/content/projects/`. The file name is the URL slug.
A file with `draft: true` never builds; while no project is published, `/projects/`, its nav station
and the Home "Featured projects" block are all hidden.

1. Put the hero figure in `src/assets/projects/<slug>/` (PNG or JPG from the repo).
2. Fill in the front matter. The schema in `src/content.config.ts` refuses to build a published project
   without a pitch, hero (with alt text and source URL), stack and GitHub link:

   ```md
   ---
   title: SkyPrint
   repo: tristancchoi-svg/skyprint
   draft: false
   order: 2                 # position in lists
   featured: true           # on Home (first three)
   pitch: One sentence from the README.
   hero:
     src: ../../assets/projects/skyprint/hero.png
     alt: What the figure shows, in a sentence.
     caption: Caption text. From the skyprint README.
     sourceUrl: https://github.com/tristancchoi-svg/skyprint/blob/main/figures/hero.png
   stack: [Python, C++]
   links:
     github: https://github.com/tristancchoi-svg/skyprint
     docs: https://...      # optional
   ---

   ## The problem
   ## What I built
   ## Key results          (only numbers that appear in the repo README)
   ```
3. `npm run build && npm run test:e2e`, then commit and push. The page appears at `/projects/<slug>/`,
   gets its own OG image, and joins the sitemap.

## Change colours or type

All design values are CSS custom properties in **`src/styles/tokens.css`**: colours, the type scale
(ratio 1.25, 18 px body), the 8 px spacing scale and grid gutters. Component styles use only these.
Keep the colour rules: no orange text on white, no white text on orange (both 2.98:1). The
`test:e2e` suite fails the build if either appears.

After changing the favicon design in `src/lib/og.ts`, run `npm run icons` to regenerate `public/`'s icons.

## Change the username or use a custom domain

The site URL comes from one place, `src/config/site.ts`:

- **New GitHub username:** change `GITHUB_USER`. Also rename the repo to `<newname>.github.io`.
- **Custom domain** (e.g. `tristanchoi.com`):
  1. Set `customDomain = 'tristanchoi.com'` in `src/config/site.ts`. Canonical URLs, the sitemap,
     OG tags and robots.txt all follow.
  2. Add `public/CNAME` containing just `tristanchoi.com`.
  3. At your DNS provider: four `A` records for the apex pointing to `185.199.108.153`,
     `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and the matching `AAAA` records
     `2606:50c0:8000::153` … `8003::153` if you want IPv6), plus a `CNAME` for `www` →
     `tristancchoi-svg.github.io`.
  4. Repo → Settings → Pages → Custom domain → enter it, wait for the DNS check, tick
     **Enforce HTTPS**.

## How it's built

```
src/config/site.ts        personal details + site URL (single source)
src/styles/tokens.css     colours, type scale, spacing, @font-face
src/styles/global.css     reset, links, focus, 12-column grid, prose
src/components/           SignageBand, StripMap (nav), Bullet, Section, SectionIndex,
                          Timeline, Figure, ProjectList, SiteFooter
src/layouts/Base.astro    <head> (SEO, OG, JSON-LD), band, nav, footer
src/content/projects/     one Markdown file per project
src/pages/og/[key].png.ts Open Graph images, rendered at build time with Satori + resvg
src/pages/[styleguide]    the /_styleguide kitchen sink (noindexed, not in the sitemap)
public/fonts/             TeX Gyre Heros WOFF2 + GUST Font License
.github/workflows/        QA, then withastro/action build, then deploy to Pages
```

Type is TeX Gyre Heros from the GUST e-foundry, under the GUST Font License. The files are the
unmodified 2.004 release; the WOFF2 files are a lossless wrapper of the OTFs (no subsetting or
renaming), and the OTFs in `src/assets/og/` are used only at build time to render images.
