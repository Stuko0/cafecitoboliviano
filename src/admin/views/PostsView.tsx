import { useMemo, useState } from 'react';
import { useAdmin } from '../store';
import { Badge, Button, Card, EmptyState, Modal, Pagination, Table, Toolbar, statusVariant } from '../ui';
import { formatDateShort, getAuthor, getCategory } from '../../data';

const PAGE_SIZE = 10;

export default function PostsView() {
  const { state, dispatch, notify } = useAdmin();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<'fecha' | 'titulo' | 'vistas'>('fecha');
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState<{ id: string; title: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = state.posts.slice();
    if (q) list = list.filter((p) => (p.title + ' ' + p.deck).toLowerCase().includes(q));
    if (status) list = list.filter((p) => p.status === status);
    if (category) list = list.filter((p) => p.category === category);
    if (sort === 'fecha') list.sort((a, b) => +new Date(b.date) - +new Date(a.date));
    if (sort === 'titulo') list.sort((a, b) => a.title.localeCompare(b.title, 'es'));
    if (sort === 'vistas') list.sort((a, b) => b.views - a.views);
    return list;
  }, [state.posts, query, status, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const slice = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function changeStatus(id: string, next: string) {
    dispatch({ type: 'patch', key: 'posts', id, patch: { status: next } });
    notify(`Artículo marcado como ${next}.`);
  }

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>Artículos</h1>
          <p>Gestión de artículos, estados editoriales y datos de rendimiento.</p>
        </div>
        <div className="adm-page-actions">
          <Button icon="plus" onClick={() => (window.location.hash = '#/articulos/nuevo')}>
            Nuevo artículo
          </Button>
        </div>
      </header>

      <Toolbar>
        <input
          className="adm-input adm-search"
          type="search"
          placeholder="Buscar por título o extracto..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        <select className="adm-select adm-select-sm" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Todos los estados</option>
          <option value="publicado">Publicados</option>
          <option value="borrador">Borradores</option>
          <option value="programado">Programados</option>
          <option value="revisar">En revisión</option>
        </select>
        <select className="adm-select adm-select-sm" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">Todas las categorías</option>
          {state.categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select className="adm-select adm-select-sm" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="fecha">Ordenar por fecha</option>
          <option value="titulo">Ordenar por título</option>
          <option value="vistas">Ordenar por vistas</option>
        </select>
        <span className="adm-toolbar-spacer" />
        <span className="adm-result-count">{filtered.length} resultados</span>
      </Toolbar>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState
            icon="file"
            title="Sin artículos"
            text="No hay artículos que coincidan con los filtros seleccionados."
          />
        ) : (
          <Table columns={['Artículo', 'Categoría', 'Autor', 'Estado', 'Vistas', 'Fecha']}>
            {slice.map((post) => (
              <tr key={post.id}>
                <td>
                  <a className="adm-cell-title" href={`#/articulos/${post.id}`}>{post.title}</a>
                  <span className="adm-cell-sub">{post.sponsored ? 'Patrocinado' : 'Editorial'}</span>
                </td>
                <td>{getCategory(post.category)?.name ?? 'Sin categoría'}</td>
                <td>{getAuthor(post.author)?.name ?? post.author}</td>
                <td><Badge variant={statusVariant(post.status)}>{post.status}</Badge></td>
                <td className="adm-num">{post.views.toLocaleString('es-BO')}</td>
                <td>{formatDateShort(post.date)}</td>
                <td>
                  <div className="adm-row-actions">
                    <select
                      className="adm-select adm-select-sm"
                      value={post.status}
                      onChange={(e) => changeStatus(post.id, e.target.value)}
                      aria-label={`Estado de ${post.title}`}
                    >
                      <option value="publicado">Publicar</option>
                      <option value="borrador">Borrador</option>
                      <option value="programado">Programar</option>
                      <option value="revisar">Revisar</option>
                    </select>
                    <Button variant="quiet" size="sm" icon="trash" onClick={() => setRemoving({ id: post.id, title: post.title })}>
                      Eliminar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={current} totalPages={totalPages} total={filtered.length} onChange={setPage} label="artículos" />
      </Card>

      <Modal
        open={removing !== null}
        title="Eliminar artículo"
        confirmLabel="Eliminar"
        danger
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) {
            dispatch({ type: 'remove', key: 'posts', id: removing.id });
            notify('Artículo eliminado.', 'info');
          }
          setRemoving(null);
        }}
      >
        <p>
          Se eliminará «{removing?.title}» del panel. Los datos de demostración se pueden restaurar
          desde Ajustes.
        </p>
      </Modal>
    </div>
  );
}
