import { useState } from 'react';
import { useAdmin } from '../store';
import { Button, Tabs, useToast } from '../ui';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { Campaign, Subscriber } from '../../data';

function downloadCsv(rows: string[][], name: string) {
  const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function NewsletterView() {
  const { state } = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState('suscriptores');

  const subscriberFields: FieldDef[] = [
    { name: 'email', label: 'Correo', required: true },
    { name: 'name', label: 'Nombre' },
    { name: 'source', label: 'Origen', type: 'select', options: [
      { value: 'Sitio', label: 'Sitio' },
      { value: 'Redes', label: 'Redes' },
      { value: 'Evento', label: 'Evento' },
      { value: 'Importado', label: 'Importado' },
    ] },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Activo', label: 'Activo' },
      { value: 'Pendiente', label: 'Pendiente' },
      { value: 'Baja', label: 'Baja' },
    ] },
    { name: 'subscribed', label: 'Fecha de alta', type: 'date' },
    { name: 'opens', label: 'Aperturas acumuladas', type: 'number' },
  ];

  const subscriberColumns: ColumnDef<Subscriber>[] = [
    { key: 'email', header: 'Suscriptor', render: (row) => (<><strong className="adm-cell-title">{row.name}</strong><span className="adm-cell-sub">{row.email}</span></>) },
    { key: 'source', header: 'Origen', render: (row) => row.source },
    { key: 'subscribed', header: 'Alta', render: (row) => row.subscribed },
    { key: 'opens', header: 'Aperturas', render: (row) => <span className="adm-num">{row.opens}</span> },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  const campaignFields: FieldDef[] = [
    { name: 'subject', label: 'Asunto', required: true, full: true },
    { name: 'segment', label: 'Segmento' },
    { name: 'sent', label: 'Envío', type: 'datetime-local' },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Enviada', label: 'Enviada' },
      { value: 'Programada', label: 'Programada' },
      { value: 'Borrador', label: 'Borrador' },
    ] },
    { name: 'recipients', label: 'Destinatarios', type: 'number' },
    { name: 'opens', label: 'Aperturas', type: 'number' },
    { name: 'clicks', label: 'Clics', type: 'number' },
  ];

  const campaignColumns: ColumnDef<Campaign>[] = [
    { key: 'subject', header: 'Campaña', render: (row) => (<><strong className="adm-cell-title">{row.subject}</strong><span className="adm-cell-sub">{row.segment}</span></>) },
    { key: 'recipients', header: 'Destinatarios', render: (row) => <span className="adm-num">{row.recipients.toLocaleString('es-BO')}</span> },
    { key: 'opens', header: 'Aperturas', render: (row) => (
      <span className="adm-num">{row.recipients ? Math.round((row.opens / row.recipients) * 100) : 0}%</span>
    ) },
    { key: 'clicks', header: 'Clics', render: (row) => (
      <span className="adm-num">{row.recipients ? Math.round((row.clicks / row.recipients) * 100) : 0}%</span>
    ) },
    { key: 'sent', header: 'Envío', render: (row) => (row.sent ? row.sent.slice(0, 16).replace('T', ' ') : 'Sin enviar') },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>Boletín</h1>
          <p>Suscriptores de la lista y campañas del resumen semanal del viernes.</p>
        </div>
        <div className="adm-page-actions">
          <Button
            variant="ghost"
            icon="download"
            onClick={() => {
              downloadCsv(
                [['Correo', 'Nombre', 'Origen', 'Estado', 'Alta', 'Aperturas'],
                  ...state.subscribers.map((s) => [s.email, s.name, s.source, s.status, s.subscribed, String(s.opens)])],
                'suscriptores.csv',
              );
              toast.notify('Archivo CSV generado.');
            }}
          >
            Exportar CSV
          </Button>
        </div>
      </header>

      <Tabs
        tabs={[
          { id: 'suscriptores', label: 'Suscriptores', count: state.subscribers.length },
          { id: 'campanas', label: 'Campañas', count: state.campaigns.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'suscriptores' ? (
        <EntityView<Subscriber>
          collection="subscribers"
          title=""
          subtitle=""
          hideHeader
          columns={subscriberColumns}
          fields={subscriberFields}
          searchKeys={['email', 'name']}
          createLabel="Nuevo suscriptor"
          editLabel="Editar suscriptor"
          filter={{ key: 'status', label: 'Estado', options: [
            { value: 'Activo', label: 'Activo' },
            { value: 'Pendiente', label: 'Pendiente' },
            { value: 'Baja', label: 'Baja' },
          ] }}
          sort={(a, b) => (a.subscribed < b.subscribed ? 1 : -1)}
          newRow={() => ({
            id: 's' + Date.now(),
            email: 'nuevo@correo.bo',
            name: 'Suscriptor nuevo',
            source: 'Sitio',
            status: 'Pendiente',
            subscribed: new Date().toISOString().slice(0, 10),
            opens: 0,
          })}
          formFromRow={(row) => ({ ...row })}
          rowFromForm={(form, existing) => ({
            ...existing,
            email: String(form.email ?? ''),
            name: String(form.name ?? ''),
            source: form.source as Subscriber['source'],
            status: form.status as Subscriber['status'],
            subscribed: String(form.subscribed ?? ''),
            opens: Number(form.opens ?? 0),
          })}
          rowActions={(row, api) => (
            <>
              {row.status !== 'Activo' && (
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Activo' })}>Activar</button>
              )}
              {row.status !== 'Baja' && (
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.patch({ status: 'Baja' })}>Dar de baja</button>
              )}
              <button type="button" className="adm-btn adm-btn-quiet adm-btn-sm" onClick={() => api.remove()}>Eliminar</button>
            </>
          )}
          emptyTitle="Sin suscriptores"
          emptyText="No hay suscriptores que coincidan con la búsqueda."
        />
      ) : (
        <EntityView<Campaign>
          collection="campaigns"
          title=""
          subtitle=""
          hideHeader
          columns={campaignColumns}
          fields={campaignFields}
          searchKeys={['subject', 'segment']}
          createLabel="Nueva campaña"
          editLabel="Editar campaña"
          filter={{ key: 'status', label: 'Estado', options: [
            { value: 'Enviada', label: 'Enviada' },
            { value: 'Programada', label: 'Programada' },
            { value: 'Borrador', label: 'Borrador' },
          ] }}
          sort={(a, b) => (a.sent < b.sent ? 1 : -1)}
          newRow={() => ({
            id: 'n' + Date.now(),
            subject: 'Campaña nueva',
            segment: 'Todos los activos',
            sent: '',
            recipients: state.subscribers.filter((s) => s.status === 'Activo').length,
            opens: 0,
            clicks: 0,
            status: 'Borrador',
          })}
          formFromRow={(row) => ({ ...row, sent: row.sent.slice(0, 16) })}
          rowFromForm={(form, existing) => ({
            ...existing,
            subject: String(form.subject ?? ''),
            segment: String(form.segment ?? ''),
            sent: String(form.sent ?? ''),
            recipients: Number(form.recipients ?? 0),
            opens: Number(form.opens ?? 0),
            clicks: Number(form.clicks ?? 0),
            status: (form.status ?? 'Borrador') as Campaign['status'],
          })}
          emptyTitle="Sin campañas"
          emptyText="No hay campañas que coincidan con los filtros seleccionados."
        />
      )}
    </div>
  );
}
