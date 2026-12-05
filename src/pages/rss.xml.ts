import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { formatDateShort, getCategory, postUrl, published, settings } from '../data';

export function GET(context: APIContext) {
  return rss({
    title: settings.name,
    description: settings.tagline,
    site: context.site ?? 'https://cafecitoboliviano.stuko.dev',
    items: published.map((post) => ({
      title: post.title,
      description: post.deck,
      link: postUrl(post),
      pubDate: new Date(post.date),
      category: getCategory(post.category)?.name,
      customData: `<dc:creator>${formatDateShort(post.date)}</dc:creator>`,
    })),
    customData: '<language>es-BO</language>',
  });
}
