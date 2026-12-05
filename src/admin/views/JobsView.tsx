import { useAdmin } from '../store';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { Job } from '../../data';

const jobTypes = ['Tiempo completo', 'Medio tiempo', 'Por contrato', 'Remoto'];

export default function JobsView() {
  const fields: FieldDef[] = [
    { name: 'title', label: 'Puesto', required: true, full: true },
    { name: 'slug', label: 'Enlace', required: true },
    { name: 'company', label: 'Empresa', required: true },
    { name: 'location', label: 'Sede' },
    { name: 'category', label: 'Categoría' },
    { name: 'type', label: 'Modalidad', type: 'select', options: jobTypes.map((t) => ({ value: t, label: t })) },
    { name: 'salary', label: 'Salario' },
    { name: 'plan', label: 'Plan', type: 'select', options: [
      { value: 'Oro', label: 'Oro' },
      { value: 'Platino', label: 'Platino' },
    ] },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Activa', label: 'Activa' },
      { value: 'Expirada', label: 'Expirada' },
      { value: 'Borrador', label: 'Borrador' },
    ] },
    { name: 'posted', label: 'Publicada', type: 'date' },
    { name: 'expires', label: 'Expira', type: 'date' },
    { name: 'applyEmail', label: 'Correo de postulación' },
    { name: 'description', label: 'Descripción', type: 'textarea', full: true },
  ];

  const columns: ColumnDef<Job>[] = [
    { key: 'title', header: 'Vacante', render: (row) => (<><strong className="adm-cell-title">{row.title}</strong><span className="adm-cell-sub">{row.company}</span></>) },
    { key: 'location', header: 'Sede', render: (row) => row.location },
    { key: 'type', header: 'Modalidad', render: (row) => row.type },
    { key: 'plan', header: 'Plan', render: (row) => row.plan },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
    { key: 'views', header: 'Vistas', render: (row) => <span className="adm-num">{row.views}</span> },
    { key: 'posted', header: 'Publicada', render: (row) => row.posted },
  ];

  return (
    <EntityView<Job>
      collection="jobs"
      title="Bolsa de trabajo"
      subtitle="Vacantes publicadas en la bolsa del sector café."
      columns={columns}
      fields={fields}
      searchKeys={['title', 'company', 'location', 'category']}
      createLabel="Nueva vacante"
      editLabel="Editar vacante"
      filter={{ key: 'status', label: 'Estado', options: [
        { value: 'Activa', label: 'Activa' },
        { value: 'Expirada', label: 'Expirada' },
        { value: 'Borrador', label: 'Borrador' },
      ] }}
      sort={(a, b) => +new Date(b.posted) - +new Date(a.posted)}
      newRow={() => ({
        id: 'j' + Date.now(),
        slug: 'vacante-nueva',
        title: 'Vacante nueva',
        company: 'Empresa',
        location: 'Cochabamba',
        category: 'Barismo',
        type: 'Tiempo completo',
        salary: 'A convenir',
        posted: new Date().toISOString().slice(0, 10),
        expires: '',
        status: 'Borrador',
        plan: 'Oro',
        description: '',
        applyEmail: 'empleos@cafecitoboliviano.bo',
        views: 0,
      })}
      formFromRow={(row) => ({ ...row })}
      rowFromForm={(form, existing) => ({
        ...existing,
        title: String(form.title ?? ''),
        slug: String(form.slug ?? ''),
        company: String(form.company ?? ''),
        location: String(form.location ?? ''),
        category: String(form.category ?? ''),
        type: form.type as Job['type'],
        salary: String(form.salary ?? ''),
        plan: form.plan as Job['plan'],
        status: form.status as Job['status'],
        posted: String(form.posted ?? ''),
        expires: String(form.expires ?? ''),
        applyEmail: String(form.applyEmail ?? ''),
        description: String(form.description ?? ''),
      })}
      rowActions={(row, api) => (
        <>
          {row.status !== 'Activa' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Activa' })}>Activar</button>
          )}
          {row.status === 'Activa' && (
            <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Expirada' })}>Expirar</button>
          )}
          <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.remove()}>Eliminar</button>
        </>
      )}
      emptyTitle="Sin vacantes"
      emptyText="No hay vacantes que coincidan con los filtros seleccionados."
    />
  );
}
