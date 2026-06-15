import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import { searchArticles, fetchArticles } from '../lib/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

async function liveSearch(q) {
  const res = await fetch(`${API_BASE}/news/search?q=${encodeURIComponent(q)}&pageSize=20`);
  const data = await res.json();
  return data.articles || [];
}

export default function Search({ onAuthRequired }) {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fn = q
      ? searchArticles(q).then(data => data)
      : fetchArticles({ limit: 20 }).then(data => data);
    fn
      .then(data => setResults(data || []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [q]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <main>
      <div className="container">
        <div className="search-results-header">
          <h2>
            {q ? <>Search results for <span>"{q}"</span></> : 'All Stories'}
          </h2>
          <p style={{color:'var(--grey)', marginTop:6, fontSize:14}}>{results.length} {results.length === 1 ? 'result' : 'results'} found</p>
        </div>
        {results.length === 0 ? (
          <div className="empty-state">
            <h3>No results found</h3>
            <p>Try a different search term or browse by category.</p>
          </div>
        ) : (
          <div className="results-grid">
            {results.map(a => (
              <ArticleCard key={a.id} article={a} size="medium" onAuthRequired={onAuthRequired} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
