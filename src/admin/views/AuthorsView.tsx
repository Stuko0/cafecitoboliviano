import { useAdmin } from '../store';
import { Avatar } from '../ui';
import { EntityView, type ColumnDef, type FieldDef } from './shared';
import type { Author } from '../../data';

export default function AuthorsView() {
  const { state, notify } = useAdmin();
  const countOf = (slug: string) => state.posts.filter((p) => p.author === slug).length;

  const fields: FieldDef[] = [
    { name: 'name', label: 'Nombre', required: true },
    { name: 'slug', label: 'Enlace', required: true },
    { name: 'role', label: 'Rol' },
    { name: 'location', label: 'Ubicación' },
    { name: 'email', label: 'Correo', type: 'text' },
    { name: 'bio', label: 'Biografía', type: 'textarea', full: true },
    { name: 'instagram', label: 'Instagram' },
    { name: 'linkedin', label: 'LinkedIn' },
    { name: 'x', label: 'X' },
    { name: 'facebook', label: 'Facebook' },
  ];

  const columns: ColumnDef<Author>[] = [
    { key: 'name', header: 'Autor', render: (row) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
        <Avatar name={row.name} size={32} />
        <span>
          <strong className="adm-cell-title">{row.name}</strong>
          <span className="adm-cell-sub">{row.role}</span>
        </span>
      </span>
    ) },
    { key: 'location', header: 'Ubicación', render: (row) => row.location },
    { key: 'count', header: 'Artículos', render: (row) => <span className="adm-num">{countOf(row.slug)}</span> },
    { key: 'email', header: 'Correo', render: (row) => row.email },
  ];

  return (
    <EntityView<Author>
      collection="authors"
      title="Autores"
      subtitle="Redactores, corresponsales y colaboradores de la publicación."
      columns={columns}
      fields={fields}
      searchKeys={['name', 'role', 'location', 'bio']}
      createLabel="Nuevo autor"
      editLabel="Editar autor"
      newRow={() => ({
        id: 'a' + Date.now(),
        name: 'Autor nuevo',
        slug: 'autor-nuevo',
        role: 'Colaborador',
        location: 'Bolivia',
        email: 'correo@ejemplo.bo',
        bio: '',
        social: {},
      })}
      formFromRow={(row) => ({
        name: row.name,
        slug: row.slug,
        role: row.role,
        location: row.location,
        email: row.email,
        bio: row.bio,
        instagram: row.social.instagram ?? '',
        linkedin: row.social.linkedin ?? '',
        x: row.social.x ?? '',
        facebook: row.social.facebook ?? '',
      })}
      rowFromForm={(form, existing) => ({
        ...existing,
        name: String(form.name ?? ''),
        slug: String(form.slug ?? ''),
        role: String(form.role ?? ''),
        location: String(form.location ?? ''),
        email: String(form.email ?? ''),
        bio: String(form.bio ?? ''),
        social: {
          instagram: String(form.instagram ?? '') || undefined,
          linkedin: String(form.linkedin ?? '') || undefined,
          x: String(form.x ?? '') || undefined,
          facebook: String(form.facebook ?? '') || undefined,
        },
      })}
      sort={(a, b) => a.name.localeCompare(b.name, 'es')}
      rowActions={(row, api) => (
        <button
          type="button"
          className="adm-btn adm-btn-quiet adm-btn-sm"
          onClick={() =>
            countOf(row.slug) > 0
              ? notify(`No se puede eliminar: ${countOf(row.slug)} artículos firmados por ${row.name}.`, 'error')
              : api.remove()
          }
        >
          Eliminar
        </button>
      )}
      emptyTitle="Sin autores"
      emptyText="No hay autores que coincidan con la búsqueda."
    />
  );
}
