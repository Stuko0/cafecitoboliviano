import { useMemo, useState } from 'react';

export interface JobItem {
  url: string;
  title: string;
  company: string;
  location: string;
  category: string;
  type: string;
  salary: string;
  plan: string;
  posted: string;
  views: number;
}

interface Props {
  jobs: JobItem[];
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b, 'es'));
}

export default function JobBoard({ jobs }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');

  const categories = useMemo(() => unique(jobs.map((j) => j.category)), [jobs]);
  const locations = useMemo(() => unique(jobs.map((j) => j.location)), [jobs]);
  const types = useMemo(() => unique(jobs.map((j) => j.type)), [jobs]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      const haystack = `${job.title} ${job.company} ${job.location} ${job.category}`.toLowerCase();
      if (q && !haystack.includes(q)) return false;
      if (category && job.category !== category) return false;
      if (location && job.location !== location) return false;
      if (type && job.type !== type) return false;
      return true;
    });
  }, [jobs, query, category, location, type]);

  return (
    <div>
      <form
        className="filter-bar"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Filtros de vacantes"
      >
        <div className="field">
          <label htmlFor="job-q">Buscar</label>
          <input
            id="job-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Puesto, empresa o sede"
          />
        </div>
        <div className="field">
          <label htmlFor="job-cat">Categoría</label>
          <select id="job-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="job-loc">Sede</label>
          <select id="job-loc" value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">Todas</option>
            {locations.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="job-type">Modalidad</label>
          <select id="job-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Todas</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </form>

      <p className="text-meta" style={{ margin: '0 0 16px' }}>
        {results.length} vacante{results.length === 1 ? '' : 's'} disponible{results.length === 1 ? '' : 's'}
      </p>

      {results.length === 0 && (
        <div className="empty-state">
          <h3>Sin vacantes</h3>
          <p>No hay ofertas que coincidan con los filtros. quite alguno e intente de nuevo.</p>
        </div>
      )}

      {results.map((job) => (
        <article className="job-row" key={job.url}>
          <div>
            <h2 className="job-row__title">
              <a href={job.url}>{job.title}</a>
            </h2>
            <div className="job-row__meta">
              <span>{job.company}</span>
              <span>{job.location}</span>
              <span>{job.type}</span>
              <span>{job.salary}</span>
              <span>{job.posted}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
            <span className={job.plan === 'Platino' ? 'pill pill--navy' : 'pill'}>{job.plan}</span>
            <span className="pill">{job.category}</span>
            <a className="btn btn--navy btn--sm" href={job.url}>Ver oferta</a>
          </div>
        </article>
      ))}
    </div>
  );
}
