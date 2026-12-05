import { useAdmin } from '../store';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { ContactMessage } from '../../data';

export default function MessagesView() {
  const fields: FieldDef[] = [
    { name: 'subject', label: 'Asunto', required: true },
    { name: 'name', label: 'Nombre', required: true },
    { name: 'company', label: 'Organización' },
    { name: 'email', label: 'Correo', required: true },
    { name: 'phone', label: 'Teléfono' },
    { name: 'date', label: 'Fecha', type: 'datetime-local' },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Nuevo', label: 'Nuevo' },
      { value: 'En revisión', label: 'En revisión' },
      { value: 'Respondido', label: 'Respondido' },
    ] },
    { name: 'message', label: 'Mensaje', type: 'textarea', full: true },
  ];

  const columns: ColumnDef<ContactMessage>[] = [
    { key: 'subject', header: 'Asunto', render: (row) => (<><strong className="adm-cell-title">{row.subject}</strong><span className="adm-cell-sub">{row.name} · {row.company}</span></>) },
    { key: 'email', header: 'Contacto', render: (row) => (<><span>{row.email}</span>{row.phone && <span className="adm-cell-sub">{row.phone}</span>}</>) },
    { key: 'message', header: 'Mensaje', render: (row) => row.message },
    { key: 'date', header: 'Fecha', render: (row) => row.date.slice(0, 16).replace('T', ' ') },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  return (
    <EntityView<ContactMessage>
      collection="contactMessages"
      title="Mensajes de contacto"
      subtitle="Consultas recibidas desde el formulario público de contacto."
      columns={columns}
      fields={fields}
      searchKeys={['subject', 'name', 'company', 'email', 'message']}
      createLabel="Registrar mensaje"
      editLabel="Editar mensaje"
      filter={{ key: 'status', label: 'Estado', options: [
        { value: 'Nuevo', label: 'Nuevo' },
        { value: 'En revisión', label: 'En revisión' },
        { value: 'Respondido', label: 'Respondido' },
      ] }}
      sort={(a, b) => +new Date(b.date) - +new Date(a.date)}
      newRow={() => ({
        id: 'k' + Date.now(),
        subject: 'General',
        name: 'Contacto nuevo',
        company: '',
        email: 'contacto@correo.bo',
        phone: '',
        message: '',
        date: new Date().toISOString().slice(0, 16),
        status: 'Nuevo',
      })}
      formFromRow={(row) => ({ ...row })}
      rowFromForm={(form, existing) => ({
        ...existing,
        subject: String(form.subject ?? ''),
        name: String(form.name ?? ''),
        company: String(form.company ?? ''),
        email: String(form.email ?? ''),
        phone: String(form.phone ?? ''),
        date: String(form.date ?? existing.date),
        status: (form.status ?? 'Nuevo') as ContactMessage['status'],
        message: String(form.message ?? ''),
      })}
      rowActions={(row, api) => (
        <>
          {row.status !== 'En revisión' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'En revisión' })}>Revisar</button>
          )}
          {row.status !== 'Respondido' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Respondido' })}>Responder</button>
          )}
          <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.remove()}>Eliminar</button>
        </>
      )}
      emptyTitle="Sin mensajes"
      emptyText="No hay mensajes que coincidan con los filtros seleccionados."
    />
  );
}
