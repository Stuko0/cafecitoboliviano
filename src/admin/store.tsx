import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  posts,
  pages,
  categories,
  tags,
  authors,
  jobs,
  events,
  comments,
  subscribers,
  campaigns,
  media,
  adSlots,
  advertisers,
  contactMessages,
  settings,
} from '../data';
import type { AdminState, SiteSettings } from '../data';

export const STORAGE_KEY = 'cb_admin_state_v1';
export const SESSION_KEY = 'cb_admin_session_v1';

export interface AppearanceState {
  density: 'comoda' | 'compacta';
  accent: string;
  showCovers: boolean;
}

/** Estado completo del panel: datos de src/data más la apariencia del panel. */
export interface AdminData extends AdminState {
  appearance: AppearanceState;
}

export type CollectionKey =
  | 'posts'
  | 'pages'
  | 'categories'
  | 'tags'
  | 'authors'
  | 'jobs'
  | 'events'
  | 'comments'
  | 'subscribers'
  | 'campaigns'
  | 'media'
  | 'adSlots'
  | 'advertisers'
  | 'contactMessages';

export type AdminAction =
  | { type: 'reset' }
  | { type: 'save'; key: CollectionKey; item: { id: string } & Record<string, unknown> }
  | { type: 'remove'; key: CollectionKey; id: string }
  | { type: 'patch'; key: CollectionKey; id: string; patch: Record<string, unknown> }
  | { type: 'settings'; patch: Partial<SiteSettings> }
  | { type: 'appearance'; patch: Partial<AppearanceState> };

export function initialData(): AdminData {
  return {
    posts: [...posts],
    pages: [...pages],
    categories: [...categories],
    tags: [...tags],
    authors: [...authors],
    jobs: [...jobs],
    events: [...events],
    comments: [...comments],
    subscribers: [...subscribers],
    campaigns: [...campaigns],
    media: [...media],
    adSlots: [...adSlots],
    advertisers: [...advertisers],
    contactMessages: [...contactMessages],
    settings: { ...settings },
    appearance: { density: 'comoda', accent: '#101020', showCovers: true },
  };
}

function loadPersisted(): AdminData {
  if (typeof window === 'undefined') return initialData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialData();
    const parsed = JSON.parse(raw) as Partial<AdminData> | null;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.posts)) return initialData();
    const base = initialData();
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      appearance: { ...base.appearance, ...(parsed.appearance ?? {}) },
    };
  } catch {
    return initialData();
  }
}

function reducer(state: AdminData, action: AdminAction): AdminData {
  switch (action.type) {
    case 'reset':
      return initialData();
    case 'save': {
      const list = state[action.key] as Array<{ id: string }>;
      const exists = list.some((item) => item.id === action.item.id);
      const next = exists
        ? list.map((item) => (item.id === action.item.id ? action.item : item))
        : [action.item, ...list];
      return { ...state, [action.key]: next } as AdminData;
    }
    case 'remove': {
      const list = state[action.key] as Array<{ id: string }>;
      return { ...state, [action.key]: list.filter((item) => item.id !== action.id) } as AdminData;
    }
    case 'patch': {
      const list = state[action.key] as Array<{ id: string }>;
      const next = list.map((item) =>
        item.id === action.id ? { ...item, ...action.patch } : item,
      );
      return { ...state, [action.key]: next } as AdminData;
    }
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'appearance':
      return { ...state, appearance: { ...state.appearance, ...action.patch } };
    default:
      return state;
  }
}

export type ToastTone = 'ok' | 'error' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AdminContextValue {
  state: AdminData;
  dispatch: React.Dispatch<AdminAction>;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadPersisted);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Sin almacenamiento disponible: el panel sigue funcionando en memoria.
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'ok') => {
      counter.current += 1;
      const id = counter.current;
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, 3600);
    },
    [],
  );

  const value = useMemo(
    () => ({ state, dispatch, toasts, notify, dismiss }),
    [state, toasts, notify, dismiss],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin debe usarse dentro de AdminProvider');
  return ctx;
}
