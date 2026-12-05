import { useState } from 'react';
import { useAdmin, initialData, STORAGE_KEY } from '../store';
import { Button, Card, Field, Modal, Tabs, useToast } from '../ui';

type TabId = 'sitio' | 'correos' | 'redes' | 'boletin' | 'publicidad' | 'apariencia' | 'datos';

export default function SettingsView() {
  const { state, dispatch } = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState<TabId>('sitio');
  const [form, setForm] = useState({ ...state.settings });
  const [confirmReset, setConfirmReset] = useState(false);

  const set = (key: keyof typeof form, value: string | number | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  function save() {
    dispatch({ type: 'settings', patch: form });
    toast.notify('Ajustes guardados.');
  }

  return (
    <div>
      <header className="adm-page-head">
        <div>
          <h1>Ajustes</h1>
          <p>Configuración del sitio, integraciones simuladas y datos de demostración.</p>
        </div>
        <div className="adm-page-actions">
          <Button icon="check" onClick={save}>Guardar cambios</Button>
        </div>
      </header>

      <Tabs
        tabs={[
          { id: 'sitio', label: 'Sitio' },
          { id: 'correos', label: 'Correos' },
          { id: 'redes', label: 'Redes' },
          { id: 'boletin', label: 'Boletín' },
          { id: 'publicidad', label: 'Publicidad' },
          { id: 'apariencia', label: 'Apariencia' },
          { id: 'datos', label: 'Datos' },
        ]}
        active={tab}
        onChange={(id) => setTab(id as TabId)}
      />

      {tab === 'sitio' && (
        <Card title="Datos del sitio">
          <div className="adm-form-grid">
            <Field label="Nombre" htmlFor="set-name">
              <input id="set-name" className="adm-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="Dominio" htmlFor="set-domain">
              <input id="set-domain" className="adm-input" value={form.domain} onChange={(e) => set('domain', e.target.value)} />
            </Field>
            <Field label="Lema" htmlFor="set-tag" full>
              <input id="set-tag" className="adm-input" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
            </Field>
            <Field label="Dirección" htmlFor="set-addr">
              <input id="set-addr" className="adm-input" value={form.address} onChange={(e) => set('address', e.target.value)} />
            </Field>
            <Field label="Zona horaria" htmlFor="set-tz">
              <input id="set-tz" className="adm-input" value={form.timezone} onChange={(e) => set('timezone', e.target.value)} />
            </Field>
            <Field label="Artículos por página" htmlFor="set-ppp">
              <input id="set-ppp" className="adm-input" type="number" value={form.postsPerPage} onChange={(e) => set('postsPerPage', Number(e.target.value))} />
            </Field>
            <Field label="Modo mantenimiento" htmlFor="set-maint" hint="Simulado: no bloquea el sitio público.">
              <select
                id="set-maint"
                className="adm-select"
                value={form.maintenance ? 'si' : 'no'}
                onChange={(e) => set('maintenance', e.target.value === 'si')}
              >
                <option value="no">Desactivado</option>
                <option value="si">Activado</option>
              </select>
            </Field>
            <Field label="Comentarios" htmlFor="set-comments">
              <select
                id="set-comments"
                className="adm-select"
                value={form.commentsEnabled ? 'si' : 'no'}
                onChange={(e) => set('commentsEnabled', e.target.value === 'si')}
              >
                <option value="si">Abiertos</option>
                <option value="no">Cerrados</option>
              </select>
            </Field>
          </div>
        </Card>
      )}

      {tab === 'correos' && (
        <Card title="Correos de contacto">
          <div className="adm-form-grid">
            <Field label="Redacción" htmlFor="set-ed">
              <input id="set-ed" className="adm-input" value={form.editorEmail} onChange={(e) => set('editorEmail', e.target.value)} />
            </Field>
            <Field label="Patrocinios" htmlFor="set-sp">
              <input id="set-sp" className="adm-input" value={form.sponsorEmail} onChange={(e) => set('sponsorEmail', e.target.value)} />
            </Field>
            <Field label="Bolsa de trabajo" htmlFor="set-jb">
              <input id="set-jb" className="adm-input" value={form.jobsEmail} onChange={(e) => set('jobsEmail', e.target.value)} />
            </Field>
          </div>
        </Card>
      )}

      {tab === 'redes' && (
        <Card title="Redes sociales">
          <div className="adm-form-grid">
            <Field label="Instagram" htmlFor="set-ig">
              <input id="set-ig" className="adm-input" value={form.instagram} onChange={(e) => set('instagram', e.target.value)} />
            </Field>
            <Field label="Facebook" htmlFor="set-fb">
              <input id="set-fb" className="adm-input" value={form.facebook} onChange={(e) => set('facebook', e.target.value)} />
            </Field>
            <Field label="LinkedIn" htmlFor="set-li">
              <input id="set-li" className="adm-input" value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
            </Field>
            <Field label="X" htmlFor="set-x">
              <input id="set-x" className="adm-input" value={form.x} onChange={(e) => set('x', e.target.value)} />
            </Field>
            <Field label="Canal de WhatsApp" htmlFor="set-wa" full>
              <input id="set-wa" className="adm-input" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
            </Field>
          </div>
        </Card>
      )}

      {tab === 'boletin' && (
        <Card title="Boletín">
          <div className="adm-form-grid">
            <Field label="Proveedor" htmlFor="set-provider" hint="Integración simulada en esta demostración.">
              <input id="set-provider" className="adm-input" value={form.newsletterProvider} onChange={(e) => set('newsletterProvider', e.target.value)} />
            </Field>
            <Field label="Lista de envío" htmlFor="set-list">
              <input id="set-list" className="adm-input" defaultValue="boletin-viernes" />
            </Field>
            <Field label="Asunto predeterminado" htmlFor="set-subj" full>
              <input id="set-subj" className="adm-input" defaultValue="Resumen del café boliviano, viernes" />
            </Field>
          </div>
        </Card>
      )}

      {tab === 'publicidad' && (
        <Card title="Publicidad">
          <div className="adm-form-grid">
            <Field label="Identificador de anunciante" htmlFor="set-ads" hint="Valor de demostración, no corresponde a una cuenta real.">
              <input id="set-ads" className="adm-input" value={form.adsenseId} onChange={(e) => set('adsenseId', e.target.value)} />
            </Field>
            <Field label="Política de patrocinios" htmlFor="set-pol">
              <select id="set-pol" className="adm-select" defaultValue="marcado">
                <option value="marcado">Marcar siempre el contenido patrocinado</option>
                <option value="revisar">Revisión caso por caso</option>
              </select>
            </Field>
          </div>
        </Card>
      )}

      {tab === 'apariencia' && (
        <Card title="Apariencia del panel">
          <div className="adm-form-grid">
            <Field label="Densidad" htmlFor="set-den">
              <select
                id="set-den"
                className="adm-select"
                value={state.appearance.density}
                onChange={(e) => dispatch({ type: 'appearance', patch: { density: e.target.value as 'comoda' | 'compacta' } })}
              >
                <option value="comoda">Cómoda</option>
                <option value="compacta">Compacta</option>
              </select>
            </Field>
            <Field label="Color de acento" htmlFor="set-acc">
              <input
                id="set-acc"
                className="adm-input"
                type="color"
                value={state.appearance.accent}
                onChange={(e) => dispatch({ type: 'appearance', patch: { accent: e.target.value } })}
              />
            </Field>
            <Field label="Portadas en las tablas" htmlFor="set-cov">
              <select
                id="set-cov"
                className="adm-select"
                value={state.appearance.showCovers ? 'si' : 'no'}
                onChange={(e) => dispatch({ type: 'appearance', patch: { showCovers: e.target.value === 'si' } })}
              >
                <option value="si">Visibles</option>
                <option value="no">Ocultas</option>
              </select>
            </Field>
          </div>
        </Card>
      )}

      {tab === 'datos' && (
        <>
          <Card title="Datos de demostración">
            <p style={{ marginBottom: 14 }}>
              El panel guarda sus cambios en este navegador. Restaurar devuelve artículos, páginas,
              categorías, autores, empleos, eventos, suscriptores y ajustes a los valores originales
              de la demostración.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                variant="ghost"
                icon="download"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'cafecitoboliviano-datos.json';
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.notify('Copia de los datos generada.');
                }}
              >
                Descargar copia JSON
              </Button>
              <Button variant="danger" icon="trash" onClick={() => setConfirmReset(true)}>
                Restablecer datos de demostración
              </Button>
            </div>
          </Card>

          <Card title="Almacenamiento">
            <div className="adm-list">
              <div className="adm-list-head">
                <span className="adm-list-meta">Clave</span>
                <strong>{STORAGE_KEY}</strong>
              </div>
              <div className="adm-list-head">
                <span className="adm-list-meta">Registros en memoria</span>
                <strong>
                  {state.posts.length} artículos, {state.pages.length} páginas, {state.jobs.length} vacantes,{' '}
                  {state.subscribers.length} suscriptores
                </strong>
              </div>
              <div className="adm-list-head">
                <span className="adm-list-meta">Reinicio</span>
                <strong>{initialData().posts.length} artículos originales</strong>
              </div>
            </div>
          </Card>
        </>
      )}

      <Modal
        open={confirmReset}
        title="Restablecer datos de demostración"
        confirmLabel="Restablecer"
        danger
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          dispatch({ type: 'reset' });
          setForm({ ...initialData().settings });
          toast.notify('Datos restaurados al estado original.', 'info');
          setConfirmReset(false);
        }}
      >
        <p>Se descartarán todos los cambios guardados en este navegador y volverán los datos originales.</p>
      </Modal>
    </div>
  );
}
