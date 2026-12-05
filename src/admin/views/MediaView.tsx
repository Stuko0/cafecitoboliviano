import { useState } from 'react';
import { useAdmin } from '../store';
import { Badge, Button, Card, EmptyState, Field, Modal, Toolbar, useToast } from '../ui';

function seedHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function MediaCover({ seed }: { seed: string }) {
  const h = seedHash(seed);
  const palettes = [
    ['#071c39', '#12294a', '#cdbfe3'],
    ['#1f3d2b', '#2f6f4e', '#e8e2d4'],
    ['#3a2a1c', '#8a5a2b', '#f2e7d8'],
    ['#284059', '#4c80a9', '#fdd835'],
  ];
  const [bg, mid, accent] = palettes[h % 4];
  const variant = h % 4;
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Imagen de la biblioteca">
      <rect width="600" height="400" fill={bg} />
      {variant === 0 && <path d="M0 300 L140 190 L260 268 L400 160 L600 286 L600 400 L0 400 Z" fill={mid} />}
      {variant === 1 && <ellipse cx="300" cy="214" rx="128" ry="92" fill={accent} />}
      {variant === 2 && <rect x="200" y="120" width="200" height="160" rx="16" fill={accent} />}
      {variant === 3 && <circle cx="300" cy="200" r="110" fill={accent} />}
      <rect x="0" y="0" width="600" height="400" fill="none" stroke={accent} strokeWidth="2" opacity="0.4" />
    </svg>
  );
}

export default function MediaView() {
  const { state, dispatch, notify } = useAdmin();
  const toast = useToast();
  const [selected, setSelected] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);

  const item = state.media.find((m) => m.id === selected) ?? null;

  function upload() {
    const name = fileName.trim() || 'imagen-nueva.webp';
    const seed = name.replace(/\.[a-z]+$/i, '') + '-' + Date.now();
    const created = {
      id: 'm' + Date.now(),
      title: name.replace(/\.[a-z]+$/i, '').replace(/[-_]/g, ' '),
      file: name,
      width: 1200,
      height: 800,
      uploaded: new Date().toISOString().slice(0, 10),
      seed,
      usedIn: 'Sin usar',
    };
    dispatch({ type: 'save', key: 'media', item: created as unknown as { id: string } & Record<string, unknown> });
    notify('Archivo agregado a la biblioteca.');
    setFileName('');
    setUploading(false);
  }

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>Biblioteca de medios</h1>
          <p>Imágenes de portada y recursos gráficos del sitio. Todas son generadas de forma determinista.</p>
        </div>
        <div className="adm-page-actions">
          <Button icon="plus" onClick={() => setUploading(true)}>Subir archivo</Button>
        </div>
      </header>

      <Toolbar>
        <span className="adm-result-count">{state.media.length} archivos</span>
      </Toolbar>

      <Card>
        {state.media.length === 0 ? (
          <EmptyState icon="image" title="Biblioteca vacía" text="No hay archivos en la biblioteca de medios." />
        ) : (
          <div className="adm-media-grid">
            {state.media.map((m) => (
              <button key={m.id} type="button" className="adm-media-item" onClick={() => setSelected(m.id)}>
                <span className="adm-cover-preview" style={{ display: 'block', aspectRatio: '3 / 2', overflow: 'hidden' }}>
                  <MediaCover seed={m.seed} />
                </span>
                <strong>{m.title}</strong>
                <span className="adm-list-meta">{m.width}×{m.height} · {m.uploaded}</span>
              </button>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={uploading}
        title="Subir archivo"
        confirmLabel="Agregar"
        onClose={() => setUploading(false)}
        onConfirm={upload}
      >
        <Field label="Nombre del archivo" htmlFor="media-file" hint="Simulación: no se sube ningún archivo a un servidor.">
          <input
            id="media-file"
            className="adm-input"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="portada-ejemplo.webp"
          />
        </Field>
      </Modal>

      <Modal
        open={item !== null}
        title={item?.title ?? ''}
        confirmLabel="Cerrar"
        onClose={() => setSelected(null)}
        onConfirm={() => setSelected(null)}
      >
        {item && (
          <div>
            <div className="adm-cover-preview" style={{ aspectRatio: '3 / 2', overflow: 'hidden', marginBottom: 14 }}>
              <MediaCover seed={item.seed} />
            </div>
            <div className="adm-list">
              <div className="adm-list-head"><span className="adm-list-meta">Archivo</span><strong>{item.file}</strong></div>
              <div className="adm-list-head"><span className="adm-list-meta">Dimensiones</span><strong>{item.width}×{item.height}</strong></div>
              <div className="adm-list-head"><span className="adm-list-meta">Subida</span><strong>{item.uploaded}</strong></div>
              <div className="adm-list-head"><span className="adm-list-meta">Uso</span><Badge>{item.usedIn}</Badge></div>
              <div className="adm-list-head"><span className="adm-list-meta">Semilla</span><strong>{item.seed}</strong></div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
              <Button variant="danger" size="sm" icon="trash" onClick={() => setRemoving(item.id)}>
                Eliminar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={removing !== null}
        title="Eliminar archivo"
        confirmLabel="Eliminar"
        danger
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) dispatch({ type: 'remove', key: 'media', id: removing });
          toast.notify('Archivo eliminado.', 'info');
          setRemoving(null);
          setSelected(null);
        }}
      >
        <p>Se retirará el archivo de la biblioteca. Los artículos conservan su semilla de imagen.</p>
      </Modal>
    </div>
  );
}
