import { useEffect, useMemo, useState } from 'react';
import Cover from './CoverReact';

export interface SearchItem {
  url: string;
  title: string;
  deck: string;
  date: string;
  category: string;
  author: string;
  seed: string;
  minutes: number;
}

interface Props {
  items: SearchItem[];
}

function matches(item: SearchItem, words: string[]): boolean {
  const haystack = [item.title, item.deck, item.category, item.author].join(' ').toLowerCase();
  return words.every((w) => haystack.includes(w));
}

export default function SearchIsland({ items }: Props) {
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') ?? '';
    if (q) {
      setQuery(q);
      setSubmitted(q);
    }
  }, []);

  const results = useMemo(() => {
    const words = submitted.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return items.filter((item) => matches(item, words));
  }, [items, submitted]);

  return (
    <div>
      <form
        className="search-island"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(query);
          const url = new URL(window.location.href);
          url.searchParams.set('q', query);
          window.history.replaceState({}, '', url.toString());
        }}
        role="search"
      >
        <label className="visually-hidden" htmlFor="q-main">Buscar en el sitio</label>
        <input
          id="q-main"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar artículos, categorías o autores"
        />
        <button className="btn btn--navy" type="submit">Buscar</button>
      </form>

      {submitted && (
        <p className="text-meta" style={{ margin: '18px 0 6px' }}>
          {results.length} resultado{results.length === 1 ? '' : 's'} para «{submitted}»
        </p>
      )}

      {submitted && results.length === 0 && (
        <div className="empty-state">
          <h3>Sin resultados</h3>
          <p>Pruebe con otra palabra, con el nombre de una categoría o con el de un autor.</p>
        </div>
      )}

      <div className="post-list">
        {results.map((item) => (
          <article className="post-row" key={item.url}>
            <a className="post-row__media" href={item.url} tabIndex={-1} aria-hidden="true">
              <Cover seed={item.seed} alt="" />
            </a>
            <div>
              <span className="card__kicker">{item.category}</span>
              <h2 className="post-row__title">
                <a href={item.url}>{item.title}</a>
              </h2>
              <p className="post-row__excerpt">{item.deck}</p>
              <p className="card__meta">
                <span>{item.author}</span>
                <span className="dot">·</span>
                <span>{item.date}</span>
                <span className="dot">·</span>
                <span>{item.minutes} min</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
