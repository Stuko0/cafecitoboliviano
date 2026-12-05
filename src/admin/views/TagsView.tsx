import { useAdmin } from '../store';
import { EntityView, type ColumnDef, type FieldDef } from './shared';
import type { Tag } from '../../data';

export default function TagsView() {
  const { state, notify } = useAdmin();
  const countOf = (slug: string) => state.posts.filter((p) => p.tags.includes(slug)).length;

  const fields: FieldDef[] = [
    { name: 'name', label: 'Nombre', required: true },
    { name: 'slug', label: 'Enlace', required: true },
  ];

  const columns: ColumnDef<Tag>[] = [
    { key: 'name', header: 'Etiqueta', render: (row) => <strong className="adm-cell-title">{row.name}</strong> },
    { key: 'slug', header: 'Enlace', render: (row) => `/buscar/?q=${row.slug}` },
    { key: 'count', header: 'Artículos', render: (row) => <span className="adm-num">{countOf(row.slug)}</span> },
  ];

  return (
    <EntityView<Tag>
      collection="tags"
      title="Etiquetas"
      subtitle="Etiquetas de artículos para búsqueda y contenido relacionado."
      columns={columns}
      fields={fields}
      searchKeys={['name', 'slug']}
      createLabel="Nueva etiqueta"
      editLabel="Editar etiqueta"
      newRow={() => ({ id: 't' + Date.now(), name: 'Etiqueta nueva', slug: 'etiqueta-nueva' })}
      formFromRow={(row) => ({ name: row.name, slug: row.slug })}
      rowFromForm={(form, existing) => ({ ...existing, name: String(form.name ?? ''), slug: String(form.slug ?? '') })}
      sort={(a, b) => a.name.localeCompare(b.name, 'es')}
      rowActions={(row, api) => (
        <button
          type="button"
          className="adm-btn adm-btn-quiet adm-btn-sm"
          onClick={() =>
            countOf(row.slug) > 0
              ? notify(`No se puede eliminar: ${countOf(row.slug)} artículos usan esta etiqueta.`, 'error')
              : api.remove()
          }
        >
          Eliminar
        </button>
      )}
      emptyTitle="Sin etiquetas"
      emptyText="No hay etiquetas que coincidan con la búsqueda."
    />
  );
}
