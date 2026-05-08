import { useState, useEffect, useMemo } from 'react';
import { formatDate } from '../utils';

export default function NewsPanel({ news }) {
  const { allArticles, loading, error, fetchAll, fetchCategory, categories } = news;
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filtered = useMemo(() => {
    let items = [...allArticles];
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(a =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.source?.toLowerCase().includes(q)
      );
    }
    items.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
      return (a.source || '').localeCompare(b.source || '');
    });
    return items;
  }, [allArticles, search, sortBy]);

  const isLoading = Object.values(loading).some(Boolean);

  return (
    <div>
      <div className="news-toolbar">
        <div className="search-box">
          <span className="search-box-icon">🔍</span>
          <input
            placeholder="Search articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="news-search"
          />
        </div>
        <select
          className="select-input"
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          id="news-sort"
        >
          <option value="date">Sort by Date</option>
          <option value="source">Sort by Source</option>
        </select>
        {categories.map(cat => (
          <button
            key={cat}
            className="btn btn-secondary btn-sm"
            onClick={() => {
              localStorage.removeItem(`news_${cat}`);
              fetchCategory(cat);
            }}
          >
            ↻ {cat}
          </button>
        ))}
      </div>

      {isLoading && <div className="spinner" />}
      {error && (
        <div className="error-box">
          <p>⚠️ {error}</p>
          <button className="btn btn-primary" onClick={fetchAll}>Retry</button>
        </div>
      )}

      <div className="news-grid">
        {filtered.map(article => (
          <div key={article.id} className="news-card">
            {article.image ? (
              <img
                className="news-card-img"
                src={article.image}
                alt={article.title}
                onError={e => { e.target.style.display = 'none'; }}
              />
            ) : (
              <div className="news-card-img" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', color: 'var(--text-muted)'
              }}>
                📰
              </div>
            )}
            <div className="news-card-body">
              <div className="news-card-source">{article.source} · {article.category}</div>
              <h3 className="news-card-title">{article.title}</h3>
              <p className="news-card-desc">{article.description}</p>
              <div className="news-card-meta">
                <span>✍️ {article.author}</span>
                <span>{formatDate(article.date)}</span>
              </div>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                Read More →
              </a>
            </div>
          </div>
        ))}
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="error-box">
          <p>No articles found. {search ? 'Try a different search.' : 'Click refresh to load.'}</p>
        </div>
      )}
    </div>
  );
}
