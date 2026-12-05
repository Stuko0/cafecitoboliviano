import { useAdmin } from '../store';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { Page } from '../../data';

function blocksToText(blocks: Page['body']): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'h2':
          return `# ${b.text}`;
        case 'h3':
          return `## ${b.text}`;
        case 'quote':
          return `> ${b.text}`;
        case 'list':
          return b.items.map((i) => `- ${i}`).join('\n');
        case 'takeaways':
          return [`# ${b.title}`, ...b.items.map((i) => `- ${i}`)].join('\n');
        default:
          return b.text;
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

function textToBlocks(text: string): Page['body'] {
  const blocks: Page['body'] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => l.startsWith('- '))) {
      blocks.push({ type: 'list', items: lines.map((l) => l.slice(2)) });
    } else if (lines[0].startsWith('# ')) {
      blocks.push({ type: 'h2', text: lines[0].slice(2) });
      const rest = lines.slice(1).filter((l) => !l.startsWith('- '));
      if (rest.length) blocks.push({ type: 'p', text: rest.join(' ') });
    } else if (lines[0].startsWith('## ')) {
      blocks.push({ type: 'h3', text: lines[0].slice(3) });
    } else if (lines[0].startsWith('> ')) {
      blocks.push({ type: 'quote', text: lines[0].slice(2) });
    } else {
      blocks.push({ type: 'p', text: lines.join(' ') });
    }
  }
  return blocks.length ? blocks : [{ type: 'p', text: '' }];
}

const fields: FieldDef[] = [
  { name: 'title', label: 'Título', required: true },
  { name: 'slug', label: 'Enlace', required: true },
  { name: 'deck', label: 'Extracto', type: 'textarea', full: true },
  { name: 'bodyText', label: 'Cuerpo', type: 'textarea', full: true, hint: 'Un párrafo por bloque. Use # para títulos, > para citas y - para listas.' },
  { name: 'status', label: 'Estado', type: 'select', options: [
    { value: 'publicado', label: 'Publicado' },
    { value: 'borrador', label: 'Borrador' },
    { value: 'programado', label: 'Programado' },
    { value: 'revisar', label: 'En revisión' },
  ] },
  { name: 'updated', label: 'Última actualización', type: 'date' },
];

export default function PagesView() {
  const { state } = useAdmin();

  const columns: ColumnDef<Page>[] = [
    { key: 'title', header: 'Página', render: (row) => (<><strong className="adm-cell-title">{row.title}</strong><span className="adm-cell-sub">/{row.slug}/</span></>) },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
    { key: 'updated', header: 'Actualizada', render: (row) => row.updated },
    { key: 'seo', header: 'Descripción SEO', render: (row) => row.seo.description },
  ];

  return (
    <EntityView<Page>
      collection="pages"
      title="Páginas"
      subtitle="Páginas institucionales y legales del sitio."
      columns={columns}
      fields={fields}
      searchKeys={['title', 'slug', 'deck']}
      createLabel="Nueva página"
      editLabel="Editar página"
      newRow={() => ({
        id: 'pg' + Date.now(),
        title: 'Página nueva',
        slug: 'pagina-nueva',
        deck: '',
        updated: new Date().toISOString().slice(0, 10),
        status: 'borrador',
        body: [{ type: 'p', text: '' }],
        seo: { title: '', description: '', keywords: [] },
      })}
      formFromRow={(row) => ({
        title: row.title,
        slug: row.slug,
        deck: row.deck,
        bodyText: blocksToText(row.body),
        status: row.status,
        updated: row.updated,
      })}
      rowFromForm={(form, existing) => ({
        ...existing,
        title: String(form.title ?? ''),
        slug: String(form.slug ?? ''),
        deck: String(form.deck ?? ''),
        body: textToBlocks(String(form.bodyText ?? '')),
        status: (form.status ?? 'borrador') as Page['status'],
        updated: String(form.updated ?? existing.updated),
        seo: {
          ...existing.seo,
          title: String(form.title ?? ''),
          description: String(form.deck ?? existing.seo.description),
        },
      })}
      sort={(a, b) => a.title.localeCompare(b.title, 'es')}
      emptyTitle="Sin páginas"
      emptyText="No hay páginas que coincidan con la búsqueda."
      onSaved={() => void state}
    />
  );
}
