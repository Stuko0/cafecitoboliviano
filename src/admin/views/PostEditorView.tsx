import { useEffect, useMemo, useState } from 'react';
import { useAdmin } from '../store';
import { Button, Card, Field, Modal, useToast } from '../ui';
import type { BodyBlock, Post, PostStatus } from '../../data';

interface Props {
  params: Record<string, string>;
}

const STATUS_LABELS: Record<PostStatus, string> = {
  publicado: 'Publicado',
  borrador: 'Borrador',
  programado: 'Programado',
  revisar: 'En revisión',
};

const BLOCK_LABELS: Record<BodyBlock['type'], string> = {
  p: 'Párrafo',
  h2: 'Título',
  h3: 'Subtítulo',
  quote: 'Cita',
  list: 'Lista',
  takeaways: 'Puntos clave',
  image: 'Imagen',
  ad: 'Anuncio',
};

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function wordsOf(blocks: BodyBlock[]): number {
  return blocks
    .map((b) => ('text' in b ? b.text : 'items' in b ? b.items.join(' ') : ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

function emptyBlock(type: BodyBlock['type']): BodyBlock {
  switch (type) {
    case 'list':
      return { type: 'list', items: ['Primer punto', 'Segundo punto'] };
    case 'takeaways':
      return { type: 'takeaways', title: 'Puntos clave', items: ['Dato principal', 'Segundo dato'] };
    case 'image':
      return { type: 'image', seed: 'imagen-nueva', caption: 'Descripción de la imagen' };
    case 'ad':
      return { type: 'ad' };
    default:
      return { type, text: '' } as BodyBlock;
  }
}

interface Draft {
  id: string;
  title: string;
  slug: string;
  slugTouched: boolean;
  deck: string;
  category: string;
  tags: string[];
  author: string;
  date: string;
  status: PostStatus;
  featured: boolean;
  sponsored: boolean;
  coverSeed: string;
  coverAlt: string;
  blocks: BodyBlock[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

function fromPost(post: Post): Draft {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    slugTouched: true,
    deck: post.deck,
    category: post.category,
    tags: [...post.tags],
    author: post.author,
    date: post.date.slice(0, 16),
    status: post.status,
    featured: post.featured,
    sponsored: post.sponsored,
    coverSeed: post.coverSeed,
    coverAlt: post.coverAlt,
    blocks: post.body.map((b) => ({ ...b, ...(Array.isArray((b as { items?: string[] }).items) ? { items: [...(b as { items: string[] }).items] } : {}) }) as BodyBlock),
    seoTitle: post.seo.title,
    seoDescription: post.seo.description,
    seoKeywords: post.seo.keywords.join(', '),
  };
}

function blankDraft(): Draft {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    id: 'p' + now.getTime(),
    title: '',
    slug: '',
    slugTouched: false,
    deck: '',
    category: 'caficultura',
    tags: [],
    author: 'redaccion',
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`,
    status: 'borrador',
    featured: false,
    sponsored: false,
    coverSeed: 'nuevo-' + now.getTime(),
    coverAlt: 'Imagen ilustrativa del artículo',
    blocks: [{ type: 'p', text: '' }],
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
  };
}

export default function PostEditorView({ params }: Props) {
  const { state, dispatch } = useAdmin();
  const toast = useToast();
  const existing = state.posts.find((p) => p.id === params.id);
  const [draft, setDraft] = useState<Draft>(() => (existing ? fromPost(existing) : blankDraft()));
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setDraft(existing ? fromPost(existing) : blankDraft());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const readingMinutes = Math.max(1, Math.round(wordsOf(draft.blocks) / 200));

  const wordCount = useMemo(() => wordsOf(draft.blocks), [draft.blocks]);

  function updateBlock(index: number, patch: Partial<BodyBlock>) {
    setDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.map((block, i) => (i === index ? ({ ...block, ...patch } as BodyBlock) : block)),
    }));
  }

  function moveBlock(index: number, delta: number) {
    setDraft((prev) => {
      const blocks = [...prev.blocks];
      const target = index + delta;
      if (target < 0 || target >= blocks.length) return prev;
      [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
      return { ...prev, blocks };
    });
  }

  function removeBlock(index: number) {
    setDraft((prev) => ({ ...prev, blocks: prev.blocks.filter((_, i) => i !== index) }));
  }

  function buildPost(status: PostStatus): Post {
    const dateIso = draft.date.length === 16 ? draft.date + ':00' : draft.date;
    return {
      id: draft.id,
      slug: draft.slug || slugify(draft.title || 'sin-titulo'),
      title: draft.title || 'Sin título',
      deck: draft.deck,
      category: draft.category,
      tags: draft.tags,
      author: draft.author,
      date: dateIso,
      status,
      featured: draft.featured,
      sponsored: draft.sponsored,
      coverSeed: draft.coverSeed,
      coverAlt: draft.coverAlt,
      readingMinutes,
      views: existing?.views ?? 0,
      comments: existing?.comments ?? 0,
      body: draft.blocks,
      seo: {
        title: draft.seoTitle || draft.title || 'Cafecito Boliviano',
        description: draft.seoDescription || draft.deck,
        keywords: draft.seoKeywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
      },
    };
  }

  function save(status: PostStatus) {
    if (!draft.title.trim()) {
      toast.notify('Escriba un título antes de guardar.', 'error');
      return;
    }
    const post = buildPost(status);
    dispatch({ type: 'save', key: 'posts', item: post as unknown as { id: string } & Record<string, unknown> });
    toast.notify(status === 'borrador' ? 'Borrador guardado.' : 'Artículo guardado.');
    window.location.hash = '#/articulos';
  }

  function preview() {
    const post = buildPost(draft.status);
    const d = new Date(post.date);
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    window.open(`/${year}/${month}/${post.slug}/`, '_blank', 'noopener');
  }

  const blockText = (block: BodyBlock): string => {
    if ('text' in block) return block.text;
    if ('items' in block) return block.items.join('\n');
    return '';
  };

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>{existing ? 'Editar artículo' : 'Nuevo artículo'}</h1>
          <p>{existing ? `Editando: ${existing.title}` : 'Complete los campos y guarde como borrador o publique.'}</p>
        </div>
        <div className="adm-page-actions">
          <Button variant="ghost" icon="eye" onClick={preview}>Previsualizar</Button>
          <Button variant="quiet" onClick={() => save('borrador')}>Guardar borrador</Button>
          <Button icon="check" onClick={() => save(draft.status === 'borrador' ? 'publicado' : draft.status)}>
            Guardar
          </Button>
        </div>
      </header>

      <div className="adm-editor">
        <div className="adm-editor-main">
          <Card title="Contenido">
            <Field label="Título" htmlFor="post-title">
              <input
                id="post-title"
                className="adm-input"
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    title,
                    slug: prev.slugTouched ? prev.slug : slugify(title),
                    seoTitle: prev.seoTitle || title,
                  }));
                }}
                placeholder="Título del artículo"
              />
            </Field>

            <Field label="Enlace permanente" htmlFor="post-slug" hint="Se genera desde el título hasta que lo edite.">
              <input
                id="post-slug"
                className="adm-input"
                value={draft.slug}
                onChange={(e) => setDraft((prev) => ({ ...prev, slug: slugify(e.target.value), slugTouched: true }))}
                placeholder="titulo-del-articulo"
              />
            </Field>

            <Field label="Extracto" htmlFor="post-deck" hint="Aparece en listados y en la búsqueda.">
              <textarea
                id="post-deck"
                className="adm-textarea"
                rows={3}
                value={draft.deck}
                onChange={(e) => set('deck', e.target.value)}
              />
            </Field>
          </Card>

          <Card title="Cuerpo del artículo" sub={`${wordCount} palabras · ${readingMinutes} minutos de lectura`}>
            {draft.blocks.map((block, index) => (
              <div className="adm-block" key={index}>
                <div className="adm-block-head">
                  <span className="adm-block-kind">{BLOCK_LABELS[block.type]}</span>
                  <div className="adm-block-tools">
                    <button type="button" className="adm-block-tool" onClick={() => moveBlock(index, -1)} aria-label="Subir bloque">↑</button>
                    <button type="button" className="adm-block-tool" onClick={() => moveBlock(index, 1)} aria-label="Bajar bloque">↓</button>
                    <button type="button" className="adm-block-tool" onClick={() => removeBlock(index)} aria-label="Eliminar bloque">×</button>
                  </div>
                </div>

                {block.type === 'list' || block.type === 'takeaways' ? (
                  <>
                    {block.type === 'takeaways' && (
                      <input
                        className="adm-input"
                        value={block.title}
                        onChange={(e) => updateBlock(index, { title: e.target.value })}
                        aria-label="Título de la caja"
                      />
                    )}
                    <textarea
                      className="adm-textarea"
                      rows={4}
                      aria-label="Elementos de la lista"
                      value={block.items.join('\n')}
                      onChange={(e) => updateBlock(index, { items: e.target.value.split('\n') })}
                    />
                  </>
                ) : block.type === 'ad' ? (
                  <p className="adm-list-meta">Espacio publicitario que se inserta entre párrafos del artículo.</p>
                ) : block.type === 'image' ? (
                  <div className="adm-form-grid">
                    <Field label="Semilla de la imagen" htmlFor={`b-seed-${index}`}>
                      <input
                        id={`b-seed-${index}`}
                        className="adm-input"
                        value={block.seed}
                        onChange={(e) => updateBlock(index, { seed: e.target.value })}
                      />
                    </Field>
                    <Field label="Pie de foto" htmlFor={`b-cap-${index}`}>
                      <input
                        id={`b-cap-${index}`}
                        className="adm-input"
                        value={block.caption}
                        onChange={(e) => updateBlock(index, { caption: e.target.value })}
                      />
                    </Field>
                  </div>
                ) : block.type === 'quote' ? (
                  <>
                    <textarea
                      className="adm-textarea"
                      rows={3}
                      aria-label="Cita"
                      value={'text' in block ? block.text : ''}
                      onChange={(e) => updateBlock(index, { text: e.target.value })}
                    />
                    <input
                      className="adm-input"
                      placeholder="Autor de la cita (opcional)"
                      value={'cite' in block ? block.cite ?? '' : ''}
                      onChange={(e) => updateBlock(index, { cite: e.target.value })}
                    />
                  </>
                ) : (
                  <textarea
                    className="adm-textarea"
                    rows={block.type === 'p' ? 5 : 2}
                    aria-label={BLOCK_LABELS[block.type]}
                    value={blockText(block)}
                    onChange={(e) => updateBlock(index, { text: e.target.value })}
                  />
                )}
              </div>
            ))}

            <div className="adm-block-add">
              <span className="adm-block-add-label">Añadir bloque:</span>
              {(Object.keys(BLOCK_LABELS) as BodyBlock['type'][]).map((type) => (
                <Button
                  key={type}
                  variant="ghost"
                  size="sm"
                  onClick={() => setDraft((prev) => ({ ...prev, blocks: [...prev.blocks, emptyBlock(type)] }))}
                >
                  {BLOCK_LABELS[type]}
                </Button>
              ))}
            </div>
          </Card>

          <Card title="Optimización para buscadores">
            <div className="adm-seo-box">
              <Field label="Título SEO" htmlFor="seo-title">
                <input id="seo-title" className="adm-input" value={draft.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} />
              </Field>
              <Field label="Descripción" htmlFor="seo-desc">
                <textarea id="seo-desc" className="adm-textarea" rows={2} value={draft.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} />
              </Field>
              <Field label="Palabras clave" htmlFor="seo-keys" hint="Separadas por comas.">
                <input id="seo-keys" className="adm-input" value={draft.seoKeywords} onChange={(e) => set('seoKeywords', e.target.value)} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="adm-editor-side">
          <Card title="Publicación">
            <Field label="Estado" htmlFor="post-status">
              <div className="adm-status-pick" id="post-status">
                {(Object.keys(STATUS_LABELS) as PostStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={draft.status === status ? 'adm-status-opt is-active' : 'adm-status-opt'}
                    onClick={() => set('status', status)}
                  >
                    {STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Fecha de publicación" htmlFor="post-date">
              <input
                id="post-date"
                className="adm-input"
                type="datetime-local"
                value={draft.date}
                onChange={(e) => set('date', e.target.value)}
              />
            </Field>

            <Field label="Autor" htmlFor="post-author">
              <select id="post-author" className="adm-select" value={draft.author} onChange={(e) => set('author', e.target.value)}>
                {state.authors.map((a) => (
                  <option key={a.id} value={a.slug}>{a.name}</option>
                ))}
              </select>
            </Field>

            <label className="adm-check">
              <input type="checkbox" checked={draft.featured} onChange={(e) => set('featured', e.target.checked)} />
              Destacado en el inicio
            </label>
            <label className="adm-check">
              <input type="checkbox" checked={draft.sponsored} onChange={(e) => set('sponsored', e.target.checked)} />
              Contenido patrocinado
            </label>
          </Card>

          <Card title="Clasificación">
            <Field label="Categoría" htmlFor="post-category">
              <select id="post-category" className="adm-select" value={draft.category} onChange={(e) => set('category', e.target.value)}>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Etiquetas" hint="Seleccione las que apliquen.">
              <div className="adm-chips">
                {state.tags.map((tag) => {
                  const active = draft.tags.includes(tag.slug);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      className={active ? 'adm-chip is-active' : 'adm-chip'}
                      onClick={() =>
                        set('tags', active ? draft.tags.filter((t) => t !== tag.slug) : [...draft.tags, tag.slug])
                      }
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            </Field>
          </Card>

          <Card title="Imagen destacada">
            <Field label="Imagen de la biblioteca" htmlFor="post-cover">
              <select id="post-cover" className="adm-select" value={draft.coverSeed} onChange={(e) => set('coverSeed', e.target.value)}>
                {!state.media.some((m) => m.seed === draft.coverSeed) && (
                  <option value={draft.coverSeed}>{draft.coverSeed}</option>
                )}
                {state.media.map((m) => (
                  <option key={m.id} value={m.seed}>{m.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Texto alternativo" htmlFor="post-alt">
              <input id="post-alt" className="adm-input" value={draft.coverAlt} onChange={(e) => set('coverAlt', e.target.value)} />
            </Field>
            <div className="adm-cover-preview">
              <span className="adm-list-meta">Vista previa con la semilla {draft.coverSeed}</span>
            </div>
          </Card>

          {existing && (
            <Card title="Datos">
              <div className="adm-list">
                <div className="adm-list-head">
                  <span className="adm-list-meta">Vistas</span>
                  <strong>{existing.views.toLocaleString('es-BO')}</strong>
                </div>
                <div className="adm-list-head">
                  <span className="adm-list-meta">Comentarios</span>
                  <strong>{existing.comments}</strong>
                </div>
              </div>
              <Button variant="danger" size="sm" icon="trash" onClick={() => setConfirmDelete(true)}>
                Eliminar artículo
              </Button>
            </Card>
          )}
        </div>
      </div>

      <div className="adm-sticky-actions">
        <span className="adm-reading">{readingMinutes} min de lectura · {wordCount} palabras</span>
        <div>
          <Button variant="quiet" onClick={() => (window.location.hash = '#/articulos')}>Cancelar</Button>
          <Button variant="ghost" onClick={() => save('borrador')}>Guardar borrador</Button>
          <Button icon="check" onClick={() => save(draft.status === 'borrador' ? 'publicado' : draft.status)}>Guardar</Button>
        </div>
      </div>

      <Modal
        open={confirmDelete}
        title="Eliminar artículo"
        confirmLabel="Eliminar"
        danger
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (existing) dispatch({ type: 'remove', key: 'posts', id: existing.id });
          toast.notify('Artículo eliminado.', 'info');
          setConfirmDelete(false);
          window.location.hash = '#/articulos';
        }}
      >
        <p>Se eliminará «{existing?.title}» del panel. Puede restaurar los datos de demostración desde Ajustes.</p>
      </Modal>
    </div>
  );
}
