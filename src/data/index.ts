import type { Category, GroupId, Post, SectionGroup, Subsection } from './types';
import { partA } from './posts-a';
import { partB } from './posts-b';
import { partC } from './posts-c';
import { categories as allCategories } from './categories';
import { tags as allTags } from './tags';
import { authors as allAuthors } from './authors';
import { groups as allGroups } from './sections';
import { comments as allComments } from './comments';
import { jobs as allJobs } from './jobs';
import { events as allEvents } from './events';
import { pages as allPages } from './pages';

export * from './types';

export const posts: Post[] = [...partA, ...partB, ...partC].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
);

export const published: Post[] = posts.filter((p) => p.status === 'publicado');

export const groups: SectionGroup[] = allGroups;
export const categories: Category[] = allCategories;
export const tags = allTags;
export const authors = allAuthors;
export const pages = allPages;
export const comments = allComments;
export const jobs = allJobs;
export const events = allEvents;

export { settings } from './settings';
export { media } from './media';
export { adSlots, advertisers } from './ads';
export { subscribers } from './subscribers';
export { campaigns } from './campaigns';
export { contactMessages } from './contact';
export { traffic, deviceSplit, trafficSources, monthlyViews } from './stats';

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getAuthor(slug: string) {
  return authors.find((a) => a.slug === slug);
}

export function getTag(slug: string) {
  return tags.find((t) => t.slug === slug);
}

export function getPage(slug: string) {
  return pages.find((p) => p.slug === slug);
}

export function postUrl(post: Post): string {
  const d = new Date(post.date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `/${year}/${month}/${post.slug}/`;
}

export function categoryUrl(category: Category): string {
  return `/categoria/${category.slug}/`;
}

export function sectionUrl(sub: Subsection): string {
  return `/seccion/${sub.slug}/`;
}

export function postsInCategory(slug: string): Post[] {
  return published.filter((p) => p.category === slug);
}

export function postsInSubsection(sub: Subsection): Post[] {
  return published.filter((p) => sub.categories.includes(p.category));
}

export function recentPosts(limit = 6): Post[] {
  return published.slice(0, limit);
}

export function featuredPost(): Post {
  return published.find((p) => p.featured) ?? published[0];
}

export function relatedPosts(post: Post, limit = 4): Post[] {
  const sameCategory = published.filter((p) => p.slug !== post.slug && p.category === post.category);
  const sameTags = published.filter(
    (p) => p.slug !== post.slug && p.category !== post.category && p.tags.some((t) => post.tags.includes(t)),
  );
  const rest = published.filter(
    (p) => p.slug !== post.slug && p.category !== post.category && !p.tags.some((t) => post.tags.includes(t)),
  );
  return [...sameCategory, ...sameTags, ...rest].slice(0, limit);
}

export function postsByAuthor(slug: string): Post[] {
  return published.filter((p) => p.author === slug);
}

export function postsByTag(slug: string): Post[] {
  return published.filter((p) => p.tags.includes(slug));
}

export function commentsFor(slug: string) {
  return comments.filter((c) => c.postSlug === slug && c.status === 'Aprobado');
}

export function activeJobs() {
  return jobs.filter((j) => j.status === 'Activa');
}

export function publicEvents() {
  return events
    .filter((e) => e.status === 'Publicado')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function categoriesInGroup(group: GroupId): Category[] {
  return categories.filter((c) => c.group === group);
}

export function categoryCount(slug: string): number {
  return postsInCategory(slug).length;
}

const dateLong = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const dateShort = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDateLong(iso: string): string {
  return dateLong.format(new Date(iso));
}

export function formatDateShort(iso: string): string {
  return dateShort.format(new Date(iso));
}

export function formatMonthDay(iso: string): { day: string; month: string } {
  const d = new Date(iso);
  return {
    day: String(d.getUTCDate()).padStart(2, '0'),
    month: new Intl.DateTimeFormat('es-BO', { month: 'short', timeZone: 'UTC' })
      .format(d)
      .replace('.', ''),
  };
}

export function searchPosts(query: string): Post[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return published.filter((p) => {
    const haystack = [
      p.title,
      p.deck,
      getCategory(p.category)?.name ?? '',
      getAuthor(p.author)?.name ?? '',
      p.tags.join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}
