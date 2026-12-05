import { useState } from 'react';
import { useAdmin } from '../store';
import { Card, StatCard, Tabs } from '../ui';
import { EntityView, statusBadge, type ColumnDef, type FieldDef } from './shared';
import type { AdSlot, Advertiser } from '../../data';

export default function AdvertisingView() {
  const { state } = useAdmin();
  const [tab, setTab] = useState('resumen');

  const activeAdvertisers = state.advertisers.filter((a) => a.status === 'Activo');
  const monthIncome = activeAdvertisers.reduce((sum, a) => sum + a.amount, 0);
  const quarterIncome = state.advertisers
    .filter((a) => a.status !== 'Pendiente')
    .reduce((sum, a) => sum + a.amount, 0);
  const activeSlots = state.adSlots.filter((s) => s.status === 'Activo');

  const slotFields: FieldDef[] = [
    { name: 'name', label: 'Espacio', required: true },
    { name: 'size', label: 'Medida' },
    { name: 'placement', label: 'Ubicación', type: 'textarea', full: true },
    { name: 'rate', label: 'Tarifa mensual (Bs)', type: 'number' },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Activo', label: 'Activo' },
      { value: 'Pausado', label: 'Pausado' },
      { value: 'Sin inventario', label: 'Sin inventario' },
    ] },
  ];

  const slotColumns: ColumnDef<AdSlot>[] = [
    { key: 'name', header: 'Espacio', render: (row) => (<><strong className="adm-cell-title">{row.name}</strong><span className="adm-cell-sub">{row.size}</span></>) },
    { key: 'placement', header: 'Ubicación', render: (row) => row.placement },
    { key: 'rate', header: 'Tarifa mensual', render: (row) => <span className="adm-num">Bs {row.rate}</span> },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  const advertiserFields: FieldDef[] = [
    { name: 'name', label: 'Anunciante', required: true },
    { name: 'plan', label: 'Plan', required: true, full: true },
    { name: 'start', label: 'Inicio', type: 'date' },
    { name: 'end', label: 'Fin', type: 'date' },
    { name: 'amount', label: 'Importe (Bs)', type: 'number' },
    { name: 'status', label: 'Estado', type: 'select', options: [
      { value: 'Activo', label: 'Activo' },
      { value: 'Vencido', label: 'Vencido' },
      { value: 'Pendiente', label: 'Pendiente' },
    ] },
  ];

  const advertiserColumns: ColumnDef<Advertiser>[] = [
    { key: 'name', header: 'Anunciante', render: (row) => <strong className="adm-cell-title">{row.name}</strong> },
    { key: 'plan', header: 'Plan', render: (row) => row.plan },
    { key: 'period', header: 'Período', render: (row) => (row.start ? `${row.start} al ${row.end || 'sin fecha de fin'}` : 'Sin programar') },
    { key: 'amount', header: 'Importe', render: (row) => <span className="adm-num">Bs {row.amount}</span> },
    { key: 'status', header: 'Estado', render: (row) => statusBadge(row.status) },
  ];

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>Publicidad</h1>
          <p>Espacios disponibles, anunciantes contratados e ingresos de demostración.</p>
        </div>
      </header>

      <Tabs
        tabs={[
          { id: 'resumen', label: 'Resumen' },
          { id: 'espacios', label: 'Espacios', count: state.adSlots.length },
          { id: 'anunciantes', label: 'Anunciantes', count: state.advertisers.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'resumen' && (
        <>
          <div className="adm-grid-4">
            <StatCard label="Ingresos del mes" value={`Bs ${monthIncome}`} hint="Contratos activos" tone="up" icon="chart" />
            <StatCard label="Acumulado del trimestre" value={`Bs ${quarterIncome}`} hint="Todos los contratos" icon="chart" />
            <StatCard label="Espacios activos" value={activeSlots.length} hint={`de ${state.adSlots.length} definidos`} icon="image" />
            <StatCard label="Anunciantes activos" value={activeAdvertisers.length} hint={`${state.advertisers.length} en total`} icon="users" />
          </div>

          <div className="adm-grid-2">
            <Card title="Espacios activos">
              <div className="adm-list">
                {activeSlots.map((slot) => (
                  <div key={slot.id} className="adm-list-item">
                    <div className="adm-list-head">
                      <strong className="adm-list-title">{slot.name}</strong>
                      <span className="adm-num">Bs {slot.rate}</span>
                    </div>
                    <span className="adm-list-meta">{slot.size} · {slot.placement}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Contratos vigentes">
              <div className="adm-list">
                {activeAdvertisers.map((adv) => (
                  <div key={adv.id} className="adm-list-item">
                    <div className="adm-list-head">
                      <strong className="adm-list-title">{adv.name}</strong>
                      <span className="adm-num">Bs {adv.amount}</span>
                    </div>
                    <span className="adm-list-meta">{adv.plan} · hasta {adv.end}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === 'espacios' && (
        <EntityView<AdSlot>
          collection="adSlots"
          title=""
          subtitle=""
          hideHeader
          columns={slotColumns}
          fields={slotFields}
          searchKeys={['name', 'placement', 'size']}
          createLabel="Nuevo espacio"
          editLabel="Editar espacio"
          filter={{ key: 'status', label: 'Estado', options: [
            { value: 'Activo', label: 'Activo' },
            { value: 'Pausado', label: 'Pausado' },
            { value: 'Sin inventario', label: 'Sin inventario' },
          ] }}
          newRow={() => ({
            id: 'ad' + Date.now(),
            name: 'Espacio nuevo',
            size: '1110x130',
            placement: 'Por definir',
            rate: 100,
            status: 'Pausado',
          })}
          formFromRow={(row) => ({ ...row })}
          rowFromForm={(form, existing) => ({
            ...existing,
            name: String(form.name ?? ''),
            size: String(form.size ?? ''),
            placement: String(form.placement ?? ''),
            rate: Number(form.rate ?? 0),
            status: (form.status ?? 'Pausado') as AdSlot['status'],
          })}
          emptyTitle="Sin espacios"
          emptyText="No hay espacios publicitarios que coincidan con la búsqueda."
        />
      )}

      {tab === 'anunciantes' && (
        <EntityView<Advertiser>
          collection="advertisers"
          title=""
          subtitle=""
          hideHeader
          columns={advertiserColumns}
          fields={advertiserFields}
          searchKeys={['name', 'plan']}
          createLabel="Nuevo anunciante"
          editLabel="Editar anunciante"
          filter={{ key: 'status', label: 'Estado', options: [
            { value: 'Activo', label: 'Activo' },
            { value: 'Vencido', label: 'Vencido' },
            { value: 'Pendiente', label: 'Pendiente' },
          ] }}
          newRow={() => ({
            id: 'av' + Date.now(),
            name: 'Anunciante nuevo',
            plan: 'Espacio mensual',
            start: new Date().toISOString().slice(0, 10),
            end: '',
            status: 'Pendiente',
            amount: 100,
          })}
          formFromRow={(row) => ({ ...row })}
          rowFromForm={(form, existing) => ({
            ...existing,
            name: String(form.name ?? ''),
            plan: String(form.plan ?? ''),
            start: String(form.start ?? ''),
            end: String(form.end ?? ''),
            amount: Number(form.amount ?? 0),
            status: (form.status ?? 'Pendiente') as Advertiser['status'],
          })}
          sort={(a, b) => (a.name < b.name ? -1 : 1)}
          emptyTitle="Sin anunciantes"
          emptyText="No hay anunciantes que coincidan con la búsqueda."
        />
      )}
    </div>
  );
}
