import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';

/* ---------------------------------------------------------------- iconos */

export type IconName =
  | 'search'
  | 'edit'
  | 'trash'
  | 'plus'
  | 'check'
  | 'eye'
  | 'close'
  | 'menu'
  | 'chart'
  | 'users'
  | 'file'
  | 'tag'
  | 'image'
  | 'settings'
  | 'calendar'
  | 'mail'
  | 'briefcase'
  | 'download'
  | 'arrow';

const ICON_PATHS: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3z" />
      <path d="M14.5 6.5l3 3" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7" />
      <path d="M6.5 7l.8 12.2a.8.8 0 0 0 .8.8h7.8a.8.8 0 0 0 .8-.8L17.5 7" />
      <path d="M10.5 11v5.5M13.5 11v5.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chart: (
    <>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="M7.5 15.5l3.5-4 3 2.5 4.5-6" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5" />
      <path d="M15.5 6.2a3 3 0 0 1 0 5.6" />
      <path d="M17 14.4c2 .7 3.4 2.4 3.9 4.6" />
    </>
  ),
  file: (
    <>
      <path d="M6.5 3.5h7L18 8v12.5H6.5z" />
      <path d="M13 3.5V8h5" />
      <path d="M9 12.5h6M9 16h6" />
    </>
  ),
  tag: (
    <>
      <path d="M4 11.2V4.5h6.7l8.3 8.3-6.7 6.7z" />
      <circle cx="8" cy="8" r="1.3" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="1.8" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4.5 17l4.8-4.6 3.2 3 3-2.6 4 4.2" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.9 7.8l1.9 1.1M17.2 15.1l1.9 1.1M4.9 16.2l1.9-1.1M17.2 8.9l1.9-1.1" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="1.8" />
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.8" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3.5" y="7.5" width="17" height="12" rx="1.8" />
      <path d="M9 7.5V5.8A1.3 1.3 0 0 1 10.3 4.5h3.4A1.3 1.3 0 0 1 15 5.8v1.7" />
      <path d="M3.5 12.5h17" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v10" />
      <path d="M8 10.5L12 14.5l4-4" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  arrow: <path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5" />,
};

export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className ? `adm-icon ${className}` : 'adm-icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/* ---------------------------------------------------------------- avatar */

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const label = initialsOf(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={name}
      style={{ borderRadius: '50%', flex: '0 0 auto' }}
    >
      <circle cx="20" cy="20" r="20" fill="#101020" />
      <text
        x="20"
        y="20"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#ffffff"
        fontSize={label.length > 1 ? 15 : 17}
        fontFamily="Montserrat, Inter, sans-serif"
        fontWeight="600"
      >
        {label}
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- botones */

export type ButtonVariant = 'primary' | 'ghost' | 'danger' | 'quiet';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  icon?: IconName;
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    'adm-btn',
    variant === 'ghost' ? 'adm-btn-ghost' : '',
    variant === 'danger' ? 'adm-btn-danger' : '',
    variant === 'quiet' ? 'adm-btn-quiet' : '',
    size === 'sm' ? 'adm-btn-sm' : '',
    !children ? 'adm-btn-icon' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={classes} {...rest}>
      {icon ? <Icon name={icon} size={size === 'sm' ? 14 : 16} /> : null}
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- tarjetas */

export function Card({
  title,
  sub,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className ? `adm-card ${className}` : 'adm-card'}>
      {title || actions ? (
        <div className="adm-card-head">
          <div>
            {title ? <h2>{title}</h2> : null}
            {sub ? <div className="adm-card-sub">{sub}</div> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export type StatTone = 'default' | 'up' | 'down';

export function StatCard({
  label,
  value,
  hint,
  tone = 'default',
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: StatTone;
  icon?: IconName;
}) {
  return (
    <div className="adm-stat">
      <div className="adm-stat-top">
        <span className="adm-stat-label">{label}</span>
        {icon ? (
          <span className="adm-stat-icon">
            <Icon name={icon} size={17} />
          </span>
        ) : null}
      </div>
      <div className="adm-stat-value">{value}</div>
      {hint ? (
        <div
          className={
            tone === 'up' ? 'adm-stat-hint is-up' : tone === 'down' ? 'adm-stat-hint is-down' : 'adm-stat-hint'
          }
        >
          {hint}
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- insignias */

export type BadgeVariant = 'ok' | 'warn' | 'info' | 'danger' | 'neutral';

export function Badge({
  variant = 'neutral',
  children,
  dot = false,
}: {
  variant?: BadgeVariant;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span className={`adm-badge adm-badge-${variant}`}>
      {dot ? <span className="adm-dot" /> : null}
      {children}
    </span>
  );
}

/** Mapea los estados usados en los datos a una variante de insignia. */
export function statusVariant(status: string): BadgeVariant {
  const s = status.toLowerCase();
  if (['publicado', 'activo', 'aprobado', 'enviada', 'respondido', 'publicado'].includes(s)) return 'ok';
  if (['borrador', 'pendiente', 'revisar', 'programado', 'en revisión', 'nuevo'].includes(s)) return 'warn';
  if (['activa', 'en preparación'].includes(s)) return 'info';
  if (['vencido', 'spam', 'expirada'].includes(s)) return 'danger';
  return 'neutral';
}

/* ---------------------------------------------------------------- tabla */

export function Table({
  columns,
  children,
}: {
  columns: ReactNode[];
  children: ReactNode;
}) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------------- formulario */

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="adm-field">
      <label className="adm-field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint ? <span className="adm-field-hint">{hint}</span> : null}
    </div>
  );
}

/* ---------------------------------------------------------------- modal */

export function Modal({
  open,
  title,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="adm-modal-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="adm-modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <div>{children}</div>
        <div className="adm-modal-actions">
          <Button variant="ghost" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- avisos */

type ToastTone = 'ok' | 'error' | 'info';

interface ToastEntry {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastEntry[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'ok') => {
      counter.current += 1;
      const id = counter.current;
      setItems((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 3600);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="adm-toasts" role="status" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`adm-toast${item.tone === 'error' ? ' is-error' : item.tone === 'info' ? ' is-info' : ''}`}>
            <Icon name={item.tone === 'error' ? 'close' : 'check'} size={15} />
            <span>{item.message}</span>
            <button type="button" aria-label="Cerrar aviso" onClick={() => dismiss(item.id)}>
              <Icon name="close" size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}

/* ---------------------------------------------------------------- barra y estados */

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="adm-toolbar">{children}</div>;
}

export function EmptyState({
  icon = 'file',
  title,
  text,
  action,
}: {
  icon?: IconName;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="adm-empty">
      <div className="adm-empty-icon">
        <Icon name={icon} size={22} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="adm-tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === active}
          className={tab.id === active ? 'adm-tab is-active' : 'adm-tab'}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {typeof tab.count === 'number' ? <span className="adm-tab-count">{tab.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
  label = 'resultados',
  total,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label?: string;
  total?: number;
}) {
  if (totalPages <= 1) {
    return total !== undefined ? (
      <div className="adm-pagination">
        <span className="adm-pagination-info">
          {total} {label}
        </span>
      </div>
    ) : null;
  }

  const pages: number[] = [];
  const from = Math.max(1, Math.min(page - 2, totalPages - 4));
  const to = Math.min(totalPages, Math.max(page + 2, 5));
  for (let i = from; i <= to; i += 1) pages.push(i);

  return (
    <div className="adm-pagination">
      <span className="adm-pagination-info">
        Página {page} de {totalPages}
        {total !== undefined ? ` · ${total} ${label}` : ''}
      </span>
      <div className="adm-pagination-list">
        <button
          type="button"
          className="adm-page-btn"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Página anterior"
        >
          {'<'}
        </button>
        {pages.map((n) => (
          <button
            key={n}
            type="button"
            className={n === page ? 'adm-page-btn is-current' : 'adm-page-btn'}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="adm-page-btn"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          aria-label="Página siguiente"
        >
          {'>'}
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- gráficos */

export interface ChartPoint {
  label: string;
  value: number;
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const cx = (prev.x + curr.x) / 2;
    d += ` C ${cx.toFixed(2)} ${prev.y.toFixed(2)}, ${cx.toFixed(2)} ${curr.y.toFixed(2)}, ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`;
  }
  return d;
}

export function AreaChart({
  points,
  height = 220,
  color = '#101020',
  fill = 'rgba(16, 16, 32, 0.10)',
  formatValue = (v: number) => v.toLocaleString('es-BO'),
}: {
  points: ChartPoint[];
  height?: number;
  color?: string;
  fill?: string;
  formatValue?: (value: number) => string;
}) {
  const width = 720;
  const padX = 8;
  const padTop = 14;
  const padBottom = 26;
  const max = Math.max(1, ...points.map((p) => p.value));
  const innerH = height - padTop - padBottom;
  const step = points.length > 1 ? (width - padX * 2) / (points.length - 1) : 0;

  const coords = points.map((p, i) => ({
    x: padX + i * step,
    y: padTop + innerH - (p.value / max) * innerH,
  }));

  const line = smoothPath(coords);
  const area =
    coords.length > 0
      ? `${line} L ${coords[coords.length - 1].x.toFixed(2)} ${(padTop + innerH).toFixed(2)} L ${coords[0].x.toFixed(2)} ${(padTop + innerH).toFixed(2)} Z`
      : '';

  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <svg
        className="adm-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Gráfico de línea de tendencia"
        preserveAspectRatio="none"
        style={{ height }}
      >
        {gridLines.map((g) => {
          const y = padTop + innerH * g;
          return (
            <line
              key={g}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#eef0f3"
              strokeWidth={1}
            />
          );
        })}
        {area ? <path d={area} fill={fill} stroke="none" /> : null}
        {line ? <path d={line} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" /> : null}
        {coords.length > 0 ? (
          <circle
            cx={coords[coords.length - 1].x}
            cy={coords[coords.length - 1].y}
            r={4}
            fill="#ffffff"
            stroke={color}
            strokeWidth={2.4}
          />
        ) : null}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text
              key={`${p.label}-${i}`}
              x={coords[i].x}
              y={height - 6}
              textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
              fontSize={10.5}
              fill="#9ca3af"
              fontFamily="Inter, sans-serif"
            >
              {p.label}
            </text>
          ) : null,
        )}
        {points.length > 0 ? (
          <text
            x={padX + 2}
            y={padTop + 10}
            fontSize={10.5}
            fill="#6b7280"
            fontFamily="Inter, sans-serif"
          >
            {formatValue(max)}
          </text>
        ) : null}
      </svg>
    </div>
  );
}

export function BarChart({
  data,
  height = 220,
  color = '#101020',
  formatValue = (v: number) => v.toLocaleString('es-BO'),
}: {
  data: ChartPoint[];
  height?: number;
  color?: string;
  formatValue?: (value: number) => string;
}) {
  const width = 720;
  const padX = 8;
  const padTop = 16;
  const padBottom = 30;
  const max = Math.max(1, ...data.map((d) => d.value));
  const innerH = height - padTop - padBottom;
  const slot = data.length > 0 ? (width - padX * 2) / data.length : 1;
  const barW = Math.min(64, slot * 0.56);

  return (
    <svg
      className="adm-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Gráfico de barras"
      preserveAspectRatio="none"
      style={{ height }}
    >
      <line x1={padX} x2={width - padX} y1={padTop + innerH} y2={padTop + innerH} stroke="#e5e7eb" strokeWidth={1.2} />
      {data.map((d, i) => {
        const h = (d.value / max) * innerH;
        const cx = padX + slot * i + slot / 2;
        const y = padTop + innerH - h;
        return (
          <g key={d.label}>
            <rect
              x={cx - barW / 2}
              y={y}
              width={barW}
              height={Math.max(h, 2)}
              rx={5}
              fill={color}
              opacity={0.88}
            />
            <text
              x={cx}
              y={y - 6}
              textAnchor="middle"
              fontSize={11}
              fill="#374151"
              fontFamily="Inter, sans-serif"
              fontWeight="600"
            >
              {formatValue(d.value)}
            </text>
            <text
              x={cx}
              y={height - 8}
              textAnchor="middle"
              fontSize={10.5}
              fill="#9ca3af"
              fontFamily="Inter, sans-serif"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function Donut({
  data,
  size = 190,
  strokeWidth = 30,
  formatValue = (v: number) => `${v}%`,
}: {
  data: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  formatValue?: (value: number) => string;
}) {
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, slice) => sum + slice.value, 0) || 1;

  let offset = 0;

  return (
    <div className="adm-donut-row">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Gráfico circular de distribución"
        style={{ flex: '0 0 auto' }}
      >
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#eef0f3" strokeWidth={strokeWidth} />
        {data.map((slice) => {
          const fraction = slice.value / total;
          const dash = fraction * circumference;
          const el = (
            <circle
              key={slice.label}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${center} ${center})`}
            />
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="adm-donut-legend">
        {data.map((slice) => (
          <div key={slice.label} className="adm-legend-item">
            <span className="adm-donut-legend-left">
              <span className="adm-legend-dot" style={{ background: slice.color }} />
              {slice.label}
            </span>
            <span className="adm-donut-legend-value">{formatValue(slice.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
