import { useAdmin } from '../store';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { Comment } from '../../data';

export default function CommentsView() {
  const { state } = useAdmin();
  const postTitle = (slug: string) => state.posts.find((p) => p.slug === slug)?.title ?? 'Artículo eliminado';

  const fields: FieldDef[] = [
    { name: 'author', label: 'Autor', required: true },
    { name: 'email', label: 'Correo', required: true },
    { name: 'postSlug', label: 'Enlace del artículo' },
    { name: 'date', label: 'Fecha', type: 'datetime-local' },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Pendiente', label: 'Pendiente' },
      { value: 'Aprobado', label: 'Aprobado' },
      { value: 'Spam', label: 'Spam' },
      { value: 'Papelera', label: 'Papelera' },
    ] },
    { name: 'content', label: 'Comentario', type: 'textarea', full: true },
  ];

  const columns: ColumnDef<Comment>[] = [
    { key: 'author', header: 'Autor', render: (row) => (<><strong className="adm-cell-title">{row.author}</strong><span className="adm-cell-sub">{row.email}</span></>) },
    { key: 'post', header: 'Artículo', render: (row) => postTitle(row.postSlug) },
    { key: 'content', header: 'Comentario', render: (row) => row.content },
    { key: 'date', header: 'Fecha', render: (row) => row.date.slice(0, 10) },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  return (
    <EntityView<Comment>
      collection="comments"
      title="Comentarios"
      subtitle="Moderación de comentarios de lectores en los artículos."
      columns={columns}
      fields={fields}
      searchKeys={['author', 'email', 'content']}
      createLabel="Nuevo comentario"
      editLabel="Editar comentario"
      filter={{ key: 'status', label: 'Estado', options: [
        { value: 'Pendiente', label: 'Pendiente' },
        { value: 'Aprobado', label: 'Aprobado' },
        { value: 'Spam', label: 'Spam' },
        { value: 'Papelera', label: 'Papelera' },
      ] }}
      sort={(a, b) => +new Date(b.date) - +new Date(a.date)}
      newRow={() => ({
        id: 'cm' + Date.now(),
        postSlug: state.posts[0]?.slug ?? '',
        author: 'Lector nuevo',
        email: 'lector@correo.bo',
        date: new Date().toISOString().slice(0, 16),
        status: 'Pendiente',
        content: '',
      })}
      formFromRow={(row) => ({
        author: row.author,
        email: row.email,
        postSlug: row.postSlug,
        date: row.date.slice(0, 16),
        status: row.status,
        content: row.content,
      })}
      rowFromForm={(form, existing) => ({
        ...existing,
        author: String(form.author ?? ''),
        email: String(form.email ?? ''),
        postSlug: String(form.postSlug ?? ''),
        date: String(form.date ?? existing.date),
        status: (form.status ?? 'Pendiente') as Comment['status'],
        content: String(form.content ?? ''),
      })}
      rowActions={(row, api) => (
        <>
          {row.status !== 'Aprobado' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Aprobado' })}>Aprobar</button>
          )}
          {row.status !== 'Spam' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Spam' })}>Spam</button>
          )}
          {row.status !== 'Papelera' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Papelera' })}>Papelera</button>
          )}
          <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.remove()}>Eliminar</button>
        </>
      )}
      emptyTitle="Sin comentarios"
      emptyText="No hay comentarios que coincidan con los filtros seleccionados."
    />
  );
}
