import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Published projects, in display order. Drafts never build. */
export async function publishedProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Internal URL for a project if it is published, otherwise undefined (so callers drop the link). */
export async function projectHref(id: string): Promise<string | undefined> {
  const list = await publishedProjects();
  return list.some((p) => p.id === id) ? `/projects/${id}/` : undefined;
}
