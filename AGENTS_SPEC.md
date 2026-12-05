# Especificación de la réplica Cafecito Boliviano

Sitio estático (Astro 7.4.1 + React 19, islas) que replica la arquitectura de Perfect Daily Grind
enfocada en Bolivia. Todo el contenido es simulado. No hay backend: los formularios simulan su
respuesta y el módulo de administración guarda su estado en `localStorage`.

## Convenciones

- Español neutro, tratamiento de usted, sin voseo.
- Sin emojis en la interfaz, en documentación ni en comentarios de código.
- Sin rayas (guiones largos) en textos y commits.
- Sin placeholders del tipo "próximamente": toda vista debe tener contenido real simulado.
- Iconos en SVG en línea.
- Verificación obligatoria antes de dar por terminada una tarea: `npm run build` debe pasar.

## Comandos

```bash
cd /home/stuko/projects/cafecitoboliviano
npm run build      # debe terminar sin errores
npm run dev        # servidor de desarrollo en 4321
npm run preview    # sirve dist/
```

## Capa de datos: `src/data`

`src/data/index.ts` reexporta todo. Tipos en `src/data/types.ts`.

Exportaciones principales:

- `posts: Post[]` (todos, ordenados por fecha descendente), `published: Post[]` (solo `status === 'publicado'`).
- `categories: Category[]`, `tags`, `authors`, `groups: SectionGroup[]`, `pages: Page[]`,
  `comments: Comment[]`, `jobs: Job[]`, `events: CoffeeEvent[]`.
- `settings`, `media`, `adSlots`, `advertisers`, `subscribers`, `campaigns`, `contactMessages`,
  `traffic`, `deviceSplit`, `trafficSources`, `monthlyViews`.

Funciones:

- `getPost(slug)`, `getCategory(slug)`, `getAuthor(slug)`, `getTag(slug)`, `getPage(slug)`.
- `postUrl(post)` → `/2026/12/slug/`, `categoryUrl(cat)` → `/categoria/slug/`, `sectionUrl(sub)`.
- `postsInCategory(slug)`, `postsInSubsection(sub)`, `recentPosts(n)`, `featuredPost()`,
  `relatedPosts(post, n)`, `postsByAuthor(slug)`, `postsByTag(slug)`, `commentsFor(slug)`,
  `activeJobs()`, `publicEvents()`, `categoriesInGroup(id)`, `categoryCount(slug)`.
- `formatDateLong(iso)`, `formatDateShort(iso)`, `formatMonthDay(iso)`.
- `searchPosts(query)` → `Post[]`.

Estados de `PostStatus`: `publicado`, `borrador`, `programado`, `revisar`.

## Componentes públicos: `src/components`

| Componente | Props |
|---|---|
| `BaseLayout.astro` (en `src/layouts`) | `title`, `description`, `image?`, `type?` |
| `Header.astro` | ninguna (trae navegación desde `data`) |
| `Footer.astro` | ninguna |
| `Popups.astro` | ninguna (modal de boletín y barra de WhatsApp) |
| `AdSlot.astro` | `variant`: `header` \| `mid` \| `sidebar` \| `inarticle` \| `newsletter`, `label?` |
| `Cover.astro` | `seed`, `alt?` (SVG determinista, sin imágenes externas) |
| `Avatar.astro` | `name`, `size?` |
| `Icon.astro` | `name` (search, facebook, instagram, linkedin, x, whatsapp, mail, clock, pin, briefcase, calendar, arrow, menu, close, rss, share, chart, users, file, tag, image, settings, eye, edit, trash, plus, check, download) |
| `ArticleCard.astro` | `post`, `showExcerpt?`, `showKicker?` |
| `PostRow.astro` | `post` |
| `SectionBlock.astro` | `subsection`, `limit?`, `stacked?` |
| `GroupSection.astro` | `group` |
| `Sidebar.astro` | `variant`: `home` \| `article` |
| `SubscribeBox.astro` | `title?`, `text?` |
| `Breadcrumb.astro` | `items: {label, href?}[]` |
| `ShareBar.astro` | ninguna |
| `Body.astro` | `blocks: BodyBlock[]` |
| `AuthorBox.astro` | `author` |
| `Comments.astro` | `slug` |
| `RelatedPosts.astro` | `posts`, `title?` |
| `Pagination.astro` | `page`, `totalPages`, `basePath` |

## Rutas existentes

- `/` inicio, `/categoria/[slug]/`, `/categoria/[slug]/pagina/[n]/`, `/[year]/[month]/[slug]/`.

## CSS

- `src/styles/global.css`: sistema de diseño público (tokens en `:root`, clases de la tabla de
  componentes). Agregar clases nuevas solo al final del archivo, en un bloque comentado con la
  fecha.
- `src/styles/admin.css`: creado por el módulo de administración.
- `src/styles/pages.css`: creado para las vistas públicas restantes; cada página lo importa en su
  frontmatter con `import '../styles/pages.css';`.

## Despliegue

`public/CNAME` = `cafecitoboliviano.stuko.dev`. Flujo en `.github/workflows/deploy.yml`
(publica `dist/` en GitHub Pages). El sitio se sirve desde la raíz: sin `base` en `astro.config.mjs`.
