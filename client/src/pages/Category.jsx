import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import { fetchArticles } from '../lib/api';
import { useRegion } from '../context/RegionContext';

const MOCK = [
  { id: '1', title: 'Global Markets Rally as Inflation Data Comes in Below Expectations', excerpt: 'Stock markets around the world surged on Thursday.', category: 'BUSINESS', author: 'Sarah Mitchell', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80' },
  { id: '2', title: 'OpenAI Releases GPT-5 with Unprecedented Reasoning Capabilities', excerpt: 'The AI company has unveiled its most advanced model yet.', category: 'TECHNOLOGY', author: 'James Chen', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80' },
  { id: '3', title: 'Senate Reaches Historic Climate Agreement', excerpt: 'A sweeping climate bill passes in the Senate.', category: 'POLITICS', author: 'Emma Rodriguez', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80' },
  { id: '4', title: 'India Wins T20 World Cup in Dramatic Final', excerpt: 'A last-over thriller saw India clinch the title.', category: 'SPORTS', author: 'Raj Patel', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1540747913346-19212a4cf528?w=800&q=80' },
  { id: '5', title: 'Breakthrough Gene Therapy Eliminates Cancer', excerpt: 'New gene editing therapy shows 94% success rate.', category: 'SCIENCE', author: 'Dr. Lisa Park', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80' },
  { id: '6', title: 'SpaceX Completes First Crewed Mars Flyby', excerpt: 'Four astronauts complete a historic flyby of Mars.', category: 'SCIENCE', author: 'Mark Thompson', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&q=80' },
];

export default function Category({ onAuthRequired }) {
  const { slug } = useParams();
  const { region, switchRegion } = useRegion();
  const category = slug?.toUpperCase();
  const label = slug?.charAt(0).toUpperCase() + slug?.slice(1);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchArticles({ category: slug, limit: 30, region })
      .then(data => {
        if (data === null) {
          // Supabase not configured — use mock
          setArticles(MOCK.filter(a => a.category === category));
        } else {
          // Real Supabase response (empty = India has no articles yet)
          setArticles(data);
        }
      })
      .catch(() => setArticles(MOCK.filter(a => a.category === category)))
      .finally(() => setLoading(false));
  }, [slug, category, region]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  // India Coming Soon
  if (region === 'IN' && articles.length === 0) {
    return (
      <main>
        <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🇮🇳</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, fontWeight: 800, color: 'var(--dark)', marginBottom: 10 }}>
            India {label} — Coming Soon
          </h2>
          <p style={{ fontSize: 15, color: 'var(--grey)', maxWidth: 420, margin: '0 auto 28px' }}>
            India-specific {label.toLowerCase()} stories are on their way. We're curating the best local coverage for you.
          </p>
          <button
            onClick={() => switchRegion('WORLD')}
            style={{
              background: 'var(--red)', color: 'var(--white)',
              fontWeight: 700, fontSize: 13, letterSpacing: 1,
              textTransform: 'uppercase', padding: '12px 28px',
              borderRadius: 'var(--radius)', cursor: 'pointer',
            }}
          >
            🌍 View World {label}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="container" style={{padding:'32px 24px'}}>
        <div style={{borderBottom:'2px solid var(--grey-border)', marginBottom:28, paddingBottom:16}}>
          <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:6}}>
            <div className="section-bar" />
            <span className="category-tag" style={{fontSize:11, letterSpacing:2}}>{label}</span>
          </div>
          <h1 style={{fontFamily:'var(--font-serif)', fontSize:30, fontWeight:800}}>
            {label} News
          </h1>
          <p style={{color:'var(--grey)', marginTop:6, fontSize:14}}>
            {articles.length} {articles.length === 1 ? 'story' : 'stories'} in {label}
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="empty-state">
            <h3>No stories yet in {label}</h3>
            <p>Check back soon for the latest updates.</p>
          </div>
        ) : (
          <>
            {articles[0] && (
              <div style={{marginBottom:32}}>
                <ArticleCard article={articles[0]} size="hero" onAuthRequired={onAuthRequired} />
              </div>
            )}
            <div className="results-grid">
              {articles.slice(1).map(a => (
                <ArticleCard key={a.id} article={a} size="medium" onAuthRequired={onAuthRequired} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
