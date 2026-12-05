import { useAdmin } from '../store';
import { EntityView, type ColumnDef, type FieldDef } from './shared';
import type { Category } from '../../data';

export default function CategoriesView() {
  const { state, notify } = useAdmin();
  const countOf = (slug: string) => state.posts.filter((p) => p.category === slug).length;

  const fields: FieldDef[] = [
    { name: 'name', label: 'Nombre', required: true },
    { name: 'slug', label: 'Enlace', required: true },
    { name: 'description', label: 'Descripción', type: 'textarea', full: true },
    { name: 'group', label: 'Grupo', type: 'select', options: [
      { value: 'industria', label: 'Industria' },
      { value: 'consumidor', label: 'Consumidor' },
      { value: 'noticias', label: 'Noticias y Actualizaciones' },
    ] },
    { name: 'color', label: 'Color', type: 'color' },
  ];

  const columns: ColumnDef<Category>[] = [
    { key: 'name', header: 'Categoría', render: (row) => (<><strong className="adm-cell-title">{row.name}</strong><span className="adm-cell-sub">/categoria/{row.slug}/</span></>) },
    { key: 'group', header: 'Grupo', render: (row) => row.group },
    { key: 'count', header: 'Artículos', render: (row) => <span className="adm-num">{countOf(row.slug)}</span> },
    { key: 'color', header: 'Color', render: (row) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 14, height: 14, borderRadius: 4, background: row.color, display: 'inline-block' }} />
        {row.color}
      </span>
    ) },
    { key: 'description', header: 'Descripción', render: (row) => row.description },
  ];

  return (
    <EntityView<Category>
      collection="categories"
      title="Categorías"
      subtitle="Taxonomía principal del sitio, agrupada por sección editorial."
      columns={columns}
      fields={fields}
      searchKeys={['name', 'slug', 'description']}
      createLabel="Nueva categoría"
      editLabel="Editar categoría"
      filter={{ key: 'group', label: 'Grupo', options: [
        { value: 'industria', label: 'Industria' },
        { value: 'consumidor', label: 'Consumidor' },
        { value: 'noticias', label: 'Noticias' },
      ] }}
      newRow={() => ({
        id: 'c' + Date.now(),
        name: 'Categoría nueva',
        slug: 'categoria-nueva',
        description: '',
        group: 'industria',
        color: '#101020',
      })}
      formFromRow={(row) => ({ name: row.name, slug: row.slug, description: row.description, group: row.group, color: row.color })}
      rowFromForm={(form, existing) => ({
        ...existing,
        name: String(form.name ?? ''),
        slug: String(form.slug ?? ''),
        description: String(form.description ?? ''),
        group: form.group as Category['group'],
        color: String(form.color ?? '#101020'),
      })}
      sort={(a, b) => a.name.localeCompare(b.name, 'es')}
      rowActions={(row, api) => (
        <button
          type="button"
          className="adm-btn adm-btn-quiet adm-btn-sm"
          onClick={() =>
            countOf(row.slug) > 0
              ? notify(`No se puede eliminar: ${countOf(row.slug)} artículos usan esta categoría.`, 'error')
              : api.remove()
          }
        >
          Eliminar
        </button>
      )}
      emptyTitle="Sin categorías"
      emptyText="No hay categorías que coincidan con la búsqueda."
    />
  );
}
