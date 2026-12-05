import { useMemo } from 'react';
import { useAdmin } from '../store';
import { AreaChart, Badge, BarChart, Card, Donut, EmptyState, StatCard, Table, statusVariant } from '../ui';
import { deviceSplit, formatDateShort, getAuthor, getCategory, postUrl, traffic, trafficSources } from '../../data';

export default function DashboardView() {
  const { state } = useAdmin();

  const published = state.posts.filter((p) => p.status === 'publicado');
  const drafts = state.posts.filter((p) => p.status === 'borrador' || p.status === 'revisar' || p.status === 'programado');
  const activeSubs = state.subscribers.filter((s) => s.status === 'Activo');
  const monthIncome = state.advertisers
    .filter((a) => a.status === 'Activo')
    .reduce((sum, a) => sum + a.amount, 0);
  const pendingComments = state.comments.filter((c) => c.status === 'Pendiente');
  const topPosts = [...state.posts].sort((a, b) => b.views - a.views).slice(0, 5);
  const recentCampaigns = state.campaigns.filter((c) => c.status === 'Enviada').slice(0, 4);

  const trafficPoints = useMemo(
    () => traffic.map((point) => ({ label: point.date.slice(8), value: point.views })),
    [],
  );
  const devicePoints = deviceSplit.map((d) => ({
    label: d.label,
    value: d.value,
    color: d.label === 'Móvil' ? '#071c39' : d.label === 'Escritorio' ? '#284059' : '#cdbfe3',
  }));
  const sourcePoints = trafficSources.map((s) => ({ label: s.label, value: s.value }));

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>Inicio</h1>
          <p>Resumen de la publicación con los datos de demostración del panel.</p>
        </div>
      </header>

      <div className="adm-grid-4">
        <StatCard label="Artículos publicados" value={published.length} icon="file" hint={`${state.posts.length} en total`} />
        <StatCard label="En preparación" value={drafts.length} icon="edit" hint="Borradores, programados y en revisión" />
        <StatCard label="Suscriptores activos" value={activeSubs.length} icon="users" hint={`${state.subscribers.length} en la lista`} tone="up" />
        <StatCard label="Ingresos del mes" value={`Bs ${monthIncome}`} icon="chart" hint="Contratos activos de publicidad" tone="up" />
      </div>

      <div className="adm-grid-main">
        <Card title="Visitas de los últimos 30 días" sub="Páginas vistas por día">
          <div className="adm-chart">
            <AreaChart points={trafficPoints} />
          </div>
        </Card>
        <Card title="Dispositivos" sub="Reparto de sesiones">
          <div className="adm-donut-row">
            <Donut data={devicePoints} />
            <div className="adm-donut-legend">
              {devicePoints.map((d) => (
                <div key={d.label} className="adm-legend-item">
                  <span className="adm-legend-dot" style={{ background: d.color }} />
                  <span>{d.label}</span>
                  <strong>{d.value}%</strong>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="adm-grid-2">
        <Card title="Fuentes de tráfico" sub="Porcentaje de sesiones">
          <div className="adm-chart">
            <BarChart data={sourcePoints} />
          </div>
        </Card>

        <Card title="Accesos rápidos">
          <div className="adm-quick">
            <a className="adm-quick-link" href="#/articulos/nuevo"><span className="adm-quick-icon">+</span>Escribir un artículo</a>
            <a className="adm-quick-link" href="#/comentarios"><span className="adm-quick-icon">!</span>Revisar comentarios ({pendingComments.length})</a>
            <a className="adm-quick-link" href="#/mensajes"><span className="adm-quick-icon">@</span>Mensajes de contacto ({state.contactMessages.filter((m) => m.status === 'Nuevo').length})</a>
            <a className="adm-quick-link" href="#/boletin"><span className="adm-quick-icon">?</span>Preparar el boletín del viernes</a>
          </div>
        </Card>
      </div>

      <div className="adm-grid-main">
        <Card title="Artículos con más vistas">
          <Table columns={['Artículo', 'Categoría', 'Vistas', 'Fecha']}>
            {topPosts.map((post) => (
              <tr key={post.id}>
                <td>
                  <a className="adm-cell-title" href={`#/articulos/${post.id}`}>{post.title}</a>
                </td>
                <td>{getCategory(post.category)?.name ?? 'Sin categoría'}</td>
                <td className="adm-num">{post.views.toLocaleString('es-BO')}</td>
                <td>{formatDateShort(post.date)}</td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title="Comentarios pendientes" sub={`${pendingComments.length} esperan moderación`}>
          {pendingComments.length === 0 ? (
            <EmptyState icon="mail" title="Todo al día" text="No hay comentarios pendientes de moderación." />
          ) : (
            <div className="adm-list">
              {pendingComments.slice(0, 5).map((comment) => (
                <div key={comment.id} className="adm-list-item">
                  <div className="adm-list-head">
                    <strong className="adm-list-title">{comment.author}</strong>
                    <Badge variant={statusVariant(comment.status)}>{comment.status}</Badge>
                  </div>
                  <p className="adm-list-text">{comment.content}</p>
                  <span className="adm-list-meta">{formatDateShort(comment.date)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Boletines enviados" sub="Tasas calculadas sobre los envíos de demostración">
        <Table columns={['Asunto', 'Destinatarios', 'Aperturas', 'Clics', 'Estado']}>
          {recentCampaigns.map((campaign) => (
            <tr key={campaign.id}>
              <td className="adm-cell-title">{campaign.subject}</td>
              <td className="adm-num">{campaign.recipients.toLocaleString('es-BO')}</td>
              <td className="adm-num">
                {campaign.recipients ? Math.round((campaign.opens / campaign.recipients) * 100) : 0}%
              </td>
              <td className="adm-num">
                {campaign.recipients ? Math.round((campaign.clicks / campaign.recipients) * 100) : 0}%
              </td>
              <td>
                <Badge variant={statusVariant(campaign.status)}>{campaign.status}</Badge>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}
