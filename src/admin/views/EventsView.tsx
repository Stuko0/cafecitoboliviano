import { useAdmin } from '../store';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { CoffeeEvent } from '../../data';

const eventTypes = ['Feria', 'Taller', 'Competencia', 'Cata', 'Curso', 'Foro'];

export default function EventsView() {
  const fields: FieldDef[] = [
    { name: 'title', label: 'Título', required: true, full: true },
    { name: 'slug', label: 'Enlace', required: true },
    { name: 'date', label: 'Fecha de inicio', type: 'date', required: true },
    { name: 'location', label: 'Sede' },
    { name: 'type', label: 'Tipo', type: 'select', options: eventTypes.map((t) => ({ value: t, label: t })) },
    { name: 'organizer', label: 'Organiza' },
    { name: 'price', label: 'Precio' },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Publicado', label: 'Publicado' },
      { value: 'Borrador', label: 'Borrador' },
      { value: 'Finalizado', label: 'Finalizado' },
    ] },
    { name: 'description', label: 'Descripción', type: 'textarea', full: true },
    { name: 'url', label: 'Enlace externo' },
  ];

  const columns: ColumnDef<CoffeeEvent>[] = [
    { key: 'title', header: 'Evento', render: (row) => (<><strong className="adm-cell-title">{row.title}</strong><span className="adm-cell-sub">{row.organizer}</span></>) },
    { key: 'date', header: 'Fecha', render: (row) => row.date },
    { key: 'location', header: 'Sede', render: (row) => row.location },
    { key: 'type', header: 'Tipo', render: (row) => row.type },
    { key: 'price', header: 'Precio', render: (row) => row.price },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  return (
    <EntityView<CoffeeEvent>
      collection="events"
      title="Eventos"
      subtitle="Calendario de ferias, catas, talleres y competencias del sector."
      columns={columns}
      fields={fields}
      searchKeys={['title', 'location', 'organizer', 'type']}
      createLabel="Nuevo evento"
      editLabel="Editar evento"
      filter={{ key: 'status', label: 'Estado', options: [
        { value: 'Publicado', label: 'Publicado' },
        { value: 'Borrador', label: 'Borrador' },
        { value: 'Finalizado', label: 'Finalizado' },
      ] }}
      sort={(a, b) => +new Date(a.date) - +new Date(b.date)}
      newRow={() => ({
        id: 'e' + Date.now(),
        slug: 'evento-nuevo',
        title: 'Evento nuevo',
        date: new Date().toISOString().slice(0, 10),
        location: 'Cochabamba',
        type: 'Cata',
        organizer: 'Cafecito Boliviano',
        status: 'Borrador',
        description: '',
        price: 'Entrada libre',
        url: '',
      })}
      formFromRow={(row) => ({ ...row, endDate: row.endDate ?? '' })}
      rowFromForm={(form, existing) => ({
        ...existing,
        title: String(form.title ?? ''),
        slug: String(form.slug ?? ''),
        date: String(form.date ?? ''),
        location: String(form.location ?? ''),
        type: form.type as CoffeeEvent['type'],
        organizer: String(form.organizer ?? ''),
        price: String(form.price ?? ''),
        status: form.status as CoffeeEvent['status'],
        description: String(form.description ?? ''),
        url: String(form.url ?? ''),
      })}
      rowActions={(row, api) => (
        <>
          {row.status !== 'Publicado' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Publicado' })}>Publicar</button>
          )}
          <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.remove()}>Eliminar</button>
        </>
      )}
      emptyTitle="Sin eventos"
      emptyText="No hay eventos que coincidan con los filtros seleccionados."
    />
  );
}
