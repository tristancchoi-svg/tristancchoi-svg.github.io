import type { APIRoute, GetStaticPaths } from 'astro';
import { ogCard } from '../../lib/og';
import { publishedProjects } from '../../lib/projects';
import { site } from '../../config/site';

export const getStaticPaths: GetStaticPaths = async () => {
  const pages: { key: string; title: string; subtitle: string; kicker?: string }[] = [
    { key: 'home', title: site.name, subtitle: 'Nuclear physics research, dark-sky preservation, and Goldfish.', kicker: site.tagline },
    { key: 'research', title: 'Research', subtitle: 'Pion nuclear transparency (e4nu/CLAS12) and dark-sky preservation.' },
    { key: 'building', title: 'Building', subtitle: 'Goldfish: a social study-tracking app for iOS.' },
    { key: 'about', title: 'About', subtitle: site.tagline },
    { key: 'colophon', title: 'Colophon', subtitle: 'TeX Gyre Heros, Astro, GitHub Pages.' },
    { key: '404', title: 'No service to this page', subtitle: site.tagline },
  ];
  const projects = await publishedProjects();
  if (projects.length) pages.push({ key: 'projects', title: 'Projects', subtitle: 'Write-ups of my GitHub projects.' });
  for (const p of projects) pages.push({ key: `project-${p.id}`, title: p.data.title, subtitle: p.data.pitch ?? '' });
  return pages.map(({ key, ...props }) => ({ params: { key }, props }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await ogCard(props.title as string, props.subtitle as string, props.kicker as string | undefined);
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
