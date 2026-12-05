import { useMemo, useState, type ReactNode } from 'react';
import { useAdmin, type CollectionKey } from '../store';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Modal,
  Pagination,
  Table,
  Toolbar,
  statusVariant,
} from '../ui';

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'date' | 'datetime-local' | 'number' | 'checkbox' | 'color';
  options?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
  hint?: string;
}

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

interface EntityViewProps<T> {
  collection: CollectionKey;
  title: string;
  subtitle: string;
  columns: ColumnDef<T>[];
  fields: FieldDef[];
  searchKeys: (keyof T & string)[];
  newRow: () => T;
  formFromRow: (row: T) => Record<string, unknown>;
  rowFromForm: (form: Record<string, unknown>, existing: T) => T;
  filter?: { key: keyof T & string; label: string; options: { value: string; label: string }[] };
  rowActions?: (row: T, api: { patch: (patch: Record<string, unknown>) => void; remove: () => void }) => ReactNode;
  sort?: (a: T, b: T) => number;
  createLabel?: string;
  editLabel?: string;
  emptyTitle?: string;
  emptyText?: string;
  pageSize?: number;
  extra?: ReactNode;
  hideHeader?: boolean;
  onSaved?: (row: T) => void;
}

export function EntityView<T extends { id: string }>(props: EntityViewProps<T>) {
  const {
    collection,
    title,
    subtitle,
    columns,
    fields,
    searchKeys,
    newRow,
    formFromRow,
    rowFromForm,
    filter,
    rowActions,
    sort,
    createLabel = 'Crear registro',
    editLabel = 'Editar registro',
    emptyTitle = 'Sin resultados',
    emptyText = 'No hay registros que coincidan con la búsqueda.',
    pageSize = 10,
    extra,
    hideHeader = false,
    onSaved,
  } = props;

  const { state, dispatch, notify } = useAdmin();
  const rows = state[collection] as unknown as T[];
  const [query, setQuery] = useState('');
  const [filterValue, setFilterValue] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [removing, setRemoving] = useState<T | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows.slice();
    if (q) {
      list = list.filter((row) =>
        searchKeys.some((key) => String(row[key] ?? '').toLowerCase().includes(q)),
      );
    }
    if (filter && filterValue) {
      list = list.filter((row) => String(row[filter.key] ?? '') === filterValue);
    }
    if (sort) list = [...list].sort(sort);
    return list;
  }, [rows, query, filterValue, filter, searchKeys, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const slice = filtered.slice((current - 1) * pageSize, current * pageSize);

  function openNew() {
    setEditing(null);
    setForm(formFromRow(newRow()));
    setOpen(true);
  }

  function openEdit(row: T) {
    setEditing(row);
    setForm(formFromRow(row));
    setOpen(true);
  }

  function save() {
    const existing = editing ?? newRow();
    const row = rowFromForm(form, existing);
    dispatch({ type: 'save', key: collection, item: row as unknown as { id: string } & Record<string, unknown> });
    notify(editing ? 'Cambios guardados.' : 'Registro creado.');
    setEditing(null);
    setOpen(false);
    onSaved?.(row);
  }

  function confirmRemove() {
    if (!removing) return;
    dispatch({ type: 'remove', key: collection, id: removing.id });
    notify('Registro eliminado.', 'info');
    setRemoving(null);
  }

  return (
    <div>
      {hideHeader ? null : (
      <header className="adm-page-head">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="adm-page-actions">
          <Button icon="plus" onClick={openNew}>
            {createLabel}
          </Button>
        </div>
      </header>
      )}

      <Toolbar>
        <input
          className="adm-input adm-search"
          type="search"
          placeholder="Buscar..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        {filter && (
          <select
            className="adm-select adm-select-sm"
            value={filterValue}
            onChange={(e) => {
              setFilterValue(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{filter.label}: todos</option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
        <span className="adm-toolbar-spacer" />
        <span className="adm-result-count">{filtered.length} resultados</span>
        {extra}
      </Toolbar>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState title={emptyTitle} text={emptyText} />
        ) : (
          <Table columns={columns.map((c) => c.header)}>
            {slice.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render(row)}</td>
                ))}
                {(rowActions || true) && (
                  <td>
                    <div className="adm-row-actions">
                      <Button variant="quiet" size="sm" icon="edit" onClick={() => openEdit(row)}>
                        Editar
                      </Button>
                      {rowActions
                        ? rowActions(row, {
                            patch: (patch) => {
                              dispatch({ type: 'patch', key: collection, id: row.id, patch });
                              notify('Estado actualizado.');
                            },
                            remove: () => setRemoving(row),
                          })
                        : (
                          <Button variant="quiet" size="sm" icon="trash" onClick={() => setRemoving(row)}>
                            Eliminar
                          </Button>
                        )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={current} totalPages={totalPages} total={filtered.length} onChange={setPage} />
      </Card>

      <Modal
        open={open}
        title={editing ? editLabel : createLabel}
        confirmLabel="Guardar"
        onConfirm={save}
        onClose={() => setOpen(false)}
      >
        <div className="adm-form-grid">
          {fields.map((field) => {
            const id = `f-${field.name}`;
            const value = form[field.name];
            const control = (() => {
              if (field.type === 'textarea') {
                return (
                  <textarea
                    id={id}
                    className="adm-textarea"
                    rows={4}
                    value={String(value ?? '')}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                  />
                );
              }
              if (field.type === 'select') {
                return (
                  <select
                    id={id}
                    className="adm-select"
                    value={String(value ?? '')}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                  >
                    {(field.options ?? []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                );
              }
              if (field.type === 'checkbox') {
                return (
                  <input
                    id={id}
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.checked }))}
                  />
                );
              }
              return (
                <input
                  id={id}
                  className="adm-input"
                  type={field.type ?? 'text'}
                  value={String(value ?? '')}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      [field.name]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                    }))
                  }
                />
              );
            })();

            return (
              <Field key={field.name} label={field.label} htmlFor={id} hint={field.hint}>
                <span className={field.full ? 'adm-block' : undefined} style={{ display: 'block' }}>
                  {control}
                </span>
              </Field>
            );
          })}
        </div>
      </Modal>

      <Modal
        open={removing !== null}
        title="Eliminar registro"
        confirmLabel="Eliminar"
        danger
        onConfirm={confirmRemove}
        onClose={() => setRemoving(null)}
      >
        <p>
          Esta acción retira el registro del panel. Los datos de demostración se pueden restaurar
          desde Ajustes.
        </p>
      </Modal>
    </div>
  );
}

export function statusBadge(status: string) {
  return <Badge variant={statusVariant(status)}>{status}</Badge>;
}
