/**
 * Build-time image rendering with Satori (layout → SVG, text as outlines) and resvg (SVG → PNG).
 * Used for Open Graph cards and the favicon set. Fonts are the unmodified TeX Gyre Heros OTFs.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const fontDir = join(process.cwd(), 'src', 'assets', 'og');
const fonts = [
  { name: 'Heros', data: readFileSync(join(fontDir, 'texgyreheros-regular.otf')), weight: 400 as const, style: 'normal' as const },
  { name: 'Heros', data: readFileSync(join(fontDir, 'texgyreheros-bold.otf')), weight: 700 as const, style: 'normal' as const },
];

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } });

const INK = '#111111';
const ORANGE = '#FF6319';

function bullet(size: number, glyph: string, bg = ORANGE, fg = '#000000'): Node {
  return h(
    'div',
    {
      width: size,
      height: size,
      borderRadius: size / 2,
      background: bg,
      color: fg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.62,
      fontWeight: 700,
      paddingTop: size * 0.05,
    },
    glyph,
  );
}

export async function svgFor(node: Node, width: number, height: number): Promise<string> {
  return satori(node as never, { width, height, fonts });
}

export function pngFromSvg(svg: string, width: number): Uint8Array {
  return new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
}

/** 1200×630 signage card: black band, white rule, orange bullet, white Heros Bold. */
export async function ogCard(title: string, subtitle: string, kicker = 'Tristan Choi'): Promise<Uint8Array> {
  const node = h(
    'div',
    { width: 1200, height: 630, display: 'flex', flexDirection: 'column', background: INK, fontFamily: 'Heros', color: '#fff', position: 'relative' },
    [
      h('div', { position: 'absolute', left: 0, right: 0, top: 40, height: 4, background: '#fff' }),
      h('div', { display: 'flex', flexDirection: 'column', padding: '120px 80px 0', flexGrow: 1 }, [
        h('div', { display: 'flex', alignItems: 'center', gap: 28 }, [
          bullet(88, 'T'),
          h('div', { fontSize: 40, fontWeight: 700, letterSpacing: -0.5 }, kicker),
        ]),
        h(
          'div',
          { marginTop: 56, fontSize: title.length > 22 ? 76 : 104, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.02, maxWidth: 1040 },
          title,
        ),
        h('div', { marginTop: 28, fontSize: 36, lineHeight: 1.25, maxWidth: 1000 }, subtitle),
      ]),
      // Strip-map line along the bottom edge.
      h('div', { position: 'absolute', left: 80, right: 80, bottom: 72, height: 8, background: ORANGE }),
      ...[0, 1, 2, 3].map((i) =>
        h('div', {
          position: 'absolute',
          left: 80 + (i * (1040 - 28)) / 3,
          bottom: 62,
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: '#fff',
        }),
      ),
    ],
  );
  return pngFromSvg(await svgFor(node, 1200, 630), 1200);
}

/** Favicon: orange circle, black Heros Bold "T". Returned as SVG (text converted to outlines). */
export async function faviconSvg(): Promise<string> {
  return svgFor(h('div', { width: 64, height: 64, display: 'flex', fontFamily: 'Heros' }, [bullet(64, 'T')]), 64, 64);
}
