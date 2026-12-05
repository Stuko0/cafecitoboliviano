import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { AdminProvider, SESSION_KEY, useAdmin } from './store';
import { Avatar, Button, Icon, ToastProvider, useToast, type IconName } from './ui';
import DashboardView from './views/DashboardView';
import PostsView from './views/PostsView';
import PostEditorView from './views/PostEditorView';
import PagesView from './views/PagesView';
import CategoriesView from './views/CategoriesView';
import TagsView from './views/TagsView';
import AuthorsView from './views/AuthorsView';
import MediaView from './views/MediaView';
import CommentsView from './views/CommentsView';
import JobsView from './views/JobsView';
import EventsView from './views/EventsView';
import NewsletterView from './views/NewsletterView';
import AdvertisingView from './views/AdvertisingView';
import MessagesView from './views/MessagesView';
import SettingsView from './views/SettingsView';

/* ---------------------------------------------------------------- rutas */

export interface RouteParams {
  params: Record<string, string>;
}

export interface RouteDef {
  /** Patrón con hash, por ejemplo `#/articulos/:id`. */
  pattern: string;
  component: ComponentType<RouteParams>;
  /** Datos de navegación; ausente en rutas sin entrada en el menú. */
  label?: string;
  icon?: IconName;
  section?: string;
}

/**
 * Mapa de rutas del panel. Para exponer una vista nueva, sustituya el
 * componente de entrada por el definitivo (por ejemplo, PagesView).
 */
export const routes: RouteDef[] = [
  { pattern: '#/inicio', component: DashboardView, label: 'Inicio', icon: 'chart', section: 'General' },

  { pattern: '#/articulos', component: PostsView, label: 'Artículos', icon: 'file', section: 'Contenido' },
  { pattern: '#/articulos/nuevo', component: PostEditorView },
  { pattern: '#/articulos/:id', component: PostEditorView },

  { pattern: '#/paginas', component: PagesView, label: 'Páginas', icon: 'file', section: 'Contenido' },
  { pattern: '#/categorias', component: CategoriesView, label: 'Categorías', icon: 'tag', section: 'Contenido' },
  { pattern: '#/etiquetas', component: TagsView, label: 'Etiquetas', icon: 'tag', section: 'Contenido' },
  { pattern: '#/autores', component: AuthorsView, label: 'Autores', icon: 'users', section: 'Equipo' },
  { pattern: '#/medios', component: MediaView, label: 'Medios', icon: 'image', section: 'Biblioteca' },
  { pattern: '#/comentarios', component: CommentsView, label: 'Comentarios', icon: 'mail', section: 'Comunidad' },
  { pattern: '#/empleos', component: JobsView, label: 'Empleos', icon: 'briefcase', section: 'Oportunidades' },
  { pattern: '#/eventos', component: EventsView, label: 'Eventos', icon: 'calendar', section: 'Oportunidades' },
  { pattern: '#/boletin', component: NewsletterView, label: 'Boletín', icon: 'mail', section: 'Audiencia' },
  { pattern: '#/publicidad', component: AdvertisingView, label: 'Publicidad', icon: 'briefcase', section: 'Ingresos' },
  { pattern: '#/mensajes', component: MessagesView, label: 'Mensajes', icon: 'mail', section: 'Audiencia' },
  { pattern: '#/ajustes', component: SettingsView, label: 'Ajustes', icon: 'settings', section: 'General' },
];

export function navigate(hash: string): void {
  window.location.hash = hash;
}

interface MatchResult {
  component: ComponentType<RouteParams>;
  params: Record<string, string>;
  pattern: string;
}

function matchRoute(hash: string): MatchResult {
  const clean = hash.split('?')[0].replace(/\/+$/, '') || '#/inicio';
  const path = clean.startsWith('#') ? clean.slice(1) : clean;
  const segments = path.split('/').filter(Boolean);

  for (const route of routes) {
    const routePath = route.pattern.replace(/^#/, '').replace(/\/+$/, '');
    const routeSegments = routePath.split('/').filter(Boolean);
    if (routeSegments.length !== segments.length) continue;

    const params: Record<string, string> = {};
    let ok = true;
    for (let i = 0; i < routeSegments.length; i += 1) {
      const rs = routeSegments[i];
      if (rs.startsWith(':')) {
        params[rs.slice(1)] = decodeURIComponent(segments[i]);
      } else if (rs !== segments[i]) {
        ok = false;
        break;
      }
    }
    if (ok) return { component: route.component, params, pattern: route.pattern };
  }

  return { component: PendingView, params: { route: path }, pattern: path };
}

function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash || '#/inicio');
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash || '#/inicio');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return hash;
}

/* ---------------------------------------------------------------- vista temporal */

function PendingView({ params }: RouteParams) {
  const route = params.route ?? '';
  return (
    <div className="adm-pending">
      <div className="adm-pending-mark">
        <Icon name="settings" size={24} />
      </div>
      <h2>Vista en preparación</h2>
      <p>
        Esta sección del panel está en preparación y mostrará aquí sus datos
        simulados en cuanto el módulo esté disponible.
      </p>
      <code>{`#${route}`}</code>
    </div>
  );
}

/* ---------------------------------------------------------------- sesión */

interface SessionInfo {
  email: string;
  remember: boolean;
}

function readSession(): SessionInfo | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionInfo | null;
    if (!parsed || typeof parsed.email !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeSession(session: SessionInfo): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(SESSION_KEY);
    const store = session.remember ? window.localStorage : window.sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento disponible: la sesión dura mientras abra la pestaña.
  }
}

function clearSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Nada que limpiar.
  }
}

function LoginScreen({ onLogin }: { onLogin: (session: SessionInfo) => void }) {
  const { state } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Ingrese el correo y la contraseña para continuar.');
      return;
    }
    const session = { email: email.trim(), remember };
    writeSession(session);
    onLogin(session);
  }

  return (
    <div className="adm-login">
      <form className="adm-login-card" onSubmit={handleSubmit} noValidate>
        <div className="adm-login-mark">
          <Avatar name={state.settings.name} size={42} />
          <div>
            <strong>{state.settings.name}</strong>
            <span>Panel de administración</span>
          </div>
        </div>
        <h1>Iniciar sesión</h1>
        <p className="adm-login-note">
          Acceso de demostración al panel del sitio. Cualquier correo y contraseña
          son válidos en esta simulación.
        </p>

        <label className="adm-field" htmlFor="adm-email">
          <span className="adm-field-label">Correo electrónico</span>
          <input
            id="adm-email"
            className="adm-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
            placeholder="nombre@ejemplo.com"
          />
        </label>

        <label className="adm-field" htmlFor="adm-password">
          <span className="adm-field-label">Contraseña</span>
          <input
            id="adm-password"
            className="adm-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
            placeholder="Su contraseña"
          />
        </label>

        <label className="adm-check" style={{ marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          Recordar la sesión en este dispositivo
        </label>

        {error ? (
          <p style={{ color: '#b3261e', fontSize: 13, margin: '0 0 14px' }}>{error}</p>
        ) : null}

        <Button type="submit" icon="arrow" style={{ width: '100%' }}>
          Entrar al panel
        </Button>

        <div className="adm-login-hint">
          Entorno simulado: no se envían datos y los cambios se guardan en este
          navegador.
        </div>
      </form>
    </div>
  );
}

/* ---------------------------------------------------------------- shell */

function SidebarNav({
  hash,
  open,
  onNavigate,
  counts,
}: {
  hash: string;
  open: boolean;
  onNavigate: () => void;
  counts: Record<string, number>;
}) {
  const menuRoutes = routes.filter((r) => r.label);
  const sections = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, RouteDef[]>();
    for (const route of menuRoutes) {
      const section = route.section ?? 'General';
      if (!map.has(section)) {
        map.set(section, []);
        order.push(section);
      }
      map.get(section)!.push(route);
    }
    return order.map((name) => ({ name, items: map.get(name)! }));
  }, []);

  const activeBase = (() => {
    const path = (hash.split('?')[0] || '').replace(/\/+$/, '');
    if (path.startsWith('#/articulos')) return '#/articulos';
    return path;
  })();

  return (
    <aside className={open ? 'adm-sidebar is-open' : 'adm-sidebar'}>
      <div className="adm-brand">
        <Avatar name="Cafecito Boliviano" size={34} />
        <div className="adm-brand-text">
          <strong>Cafecito Boliviano</strong>
          <span>Administración</span>
        </div>
      </div>
      <nav className="adm-nav" aria-label="Secciones del panel">
        {sections.map((section) => (
          <div className="adm-nav-group" key={section.name}>
            <span className="adm-nav-title">{section.name}</span>
            {section.items.map((route) => {
              const active = activeBase === route.pattern;
              const count = counts[route.pattern];
              return (
                <a
                  key={route.pattern}
                  href={route.pattern}
                  className={active ? 'adm-nav-link is-active' : 'adm-nav-link'}
                  onClick={onNavigate}
                >
                  <Icon name={route.icon ?? 'file'} size={16} />
                  {route.label}
                  {typeof count === 'number' && count > 0 ? (
                    <span className="adm-nav-count">{count}</span>
                  ) : null}
                </a>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="adm-sidebar-foot">Contenido simulado, sin backend.</div>
    </aside>
  );
}

function AdminShell({ session, onLogout }: { session: SessionInfo; onLogout: () => void }) {
  const { state } = useAdmin();
  const { notify } = useToast();
  const hash = useHashRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [query, setQuery] = useState('');
  const menuRef = useRef<HTMLDivElement | null>(null);

  const match = matchRoute(hash);
  const View = match.component;

  useEffect(() => {
    setNavOpen(false);
    setMenuOpen(false);
  }, [hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [menuOpen]);

  const counts: Record<string, number> = {
    '#/articulos': state.posts.length,
    '#/comentarios': state.comments.filter((c) => c.status === 'Pendiente').length,
    '#/mensajes': state.contactMessages.filter((m) => m.status === 'Nuevo').length,
    '#/boletin': state.subscribers.filter((s) => s.status === 'Activo').length,
  };

  const userName = session.email.split('@')[0].replace(/[._-]+/g, ' ');

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q) {
      notify('Escriba un término para buscar.', 'info');
      return;
    }
    notify(`Búsqueda simulada registrada: ${q}`, 'info');
    navigate('#/articulos');
  }

  return (
    <div className="adm-shell">
      <SidebarNav hash={hash} open={navOpen} onNavigate={() => setNavOpen(false)} counts={counts} />
      {navOpen ? <div className="adm-scrim" onClick={() => setNavOpen(false)} /> : null}

      <div className="adm-frame">
        <header className="adm-topbar">
          <button
            type="button"
            className="adm-burger"
            aria-label="Abrir menú de secciones"
            onClick={() => setNavOpen((v) => !v)}
          >
            <Icon name="menu" size={18} />
          </button>
          <span className="adm-site-name">{state.settings.name}</span>
          <span className="adm-site-tag">{state.settings.domain}</span>

          <form className="adm-search" onSubmit={handleSearch} role="search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar en el panel"
              aria-label="Buscar en el panel"
            />
          </form>

          <div className="adm-user" ref={menuRef}>
            <button
              type="button"
              className="adm-user-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <Avatar name={userName} size={28} />
              <span className="adm-user-name">{userName}</span>
            </button>
            {menuOpen ? (
              <div className="adm-user-menu" role="menu">
                <div className="adm-user-menu-head">
                  <strong>Sesión activa</strong>
                  <span>{session.email}</span>
                </div>
                <button
                  type="button"
                  className="adm-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('#/ajustes');
                  }}
                >
                  <Icon name="settings" size={15} />
                  Preferencias de la cuenta
                </button>
                <button
                  type="button"
                  className="adm-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                >
                  <Icon name="close" size={15} />
                  Cerrar sesión
                </button>
              </div>
            ) : null}
          </div>
        </header>

        <main className="adm-main">
          <View params={match.params} />
        </main>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- isla raíz */

function AdminRoot() {
  const [session, setSession] = useState<SessionInfo | null>(() => readSession());

  useEffect(() => {
    if (!window.location.hash) window.location.hash = '#/inicio';
  }, []);

  if (!session) {
    return <LoginScreen onLogin={setSession} />;
  }

  return (
    <AdminShell
      session={session}
      onLogout={() => {
        clearSession();
        setSession(null);
      }}
    />
  );
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <ToastProvider>
        <AdminRoot />
      </ToastProvider>
    </AdminProvider>
  );
}
