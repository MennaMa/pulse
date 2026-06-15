import React, { useState, useEffect } from 'react';
import ArticleCard from '../components/ArticleCard';
import { fetchArticles } from '../lib/api';
import { useRegion } from '../context/RegionContext';

// Mock data for when Supabase is not configured
const MOCK_ARTICLES = [
  { id: '1', title: 'Global Markets Rally as Inflation Data Comes in Below Expectations', excerpt: 'Stock markets around the world surged on Thursday after the latest consumer price index showed inflation cooling faster than anticipated, raising hopes for Federal Reserve rate cuts later this year.', category: 'BUSINESS', author: 'Sarah Mitchell', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80', reading_time: 5 },
  { id: '2', title: 'OpenAI Releases GPT-5 with Unprecedented Reasoning Capabilities', excerpt: 'The artificial intelligence company has unveiled its most advanced language model yet, featuring enhanced multi-step reasoning and real-time internet access.', category: 'TECHNOLOGY', author: 'James Chen', published_at: new Date(Date.now() - 3600000).toISOString(), image_url: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80', reading_time: 4 },
  { id: '3', title: 'Senate Reaches Historic Climate Agreement Ahead of UN Summit', excerpt: 'In a rare display of bipartisan cooperation, senators from both parties have agreed on a sweeping climate bill that would reduce carbon emissions by 60% by 2035.', category: 'POLITICS', author: 'Emma Rodriguez', published_at: new Date(Date.now() - 7200000).toISOString(), image_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80', reading_time: 6 },
  { id: '4', title: 'India Wins T20 World Cup in Dramatic Final Against Australia', excerpt: 'A last-over thriller in Barbados saw India clinch their second World Cup title as Jasprit Bumrah took two wickets in the final over to seal a three-run victory.', category: 'SPORTS', author: 'Raj Patel', published_at: new Date(Date.now() - 10800000).toISOString(), image_url: 'https://images.unsplash.com/photo-1540747913346-19212a4cf528?w=800&q=80', reading_time: 3 },
  { id: '5', title: 'Breakthrough Gene Therapy Eliminates Cancer in Clinical Trials', excerpt: 'Researchers have announced that a new gene editing therapy has shown a 94% success rate in eliminating certain types of aggressive cancers in Phase III clinical trials.', category: 'SCIENCE', author: 'Dr. Lisa Park', published_at: new Date(Date.now() - 14400000).toISOString(), image_url: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80', reading_time: 7 },
  { id: '6', title: 'SpaceX Successfully Completes First Crewed Mars Flyby Mission', excerpt: 'In a landmark moment for human space exploration, four astronauts have completed a historic flyby of Mars aboard the Starship spacecraft, capturing unprecedented footage.', category: 'SCIENCE', author: 'Mark Thompson', published_at: new Date(Date.now() - 18000000).toISOString(), image_url: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&q=80', reading_time: 8 },
  { id: '7', title: 'WHO Declares New Influenza Strain a Global Health Emergency', excerpt: 'The World Health Organization has raised its alert level to the highest tier following rapid spread of a novel influenza variant across 40 countries in 14 days.', category: 'HEALTH', author: 'Dr. Anita Sharma', published_at: new Date(Date.now() - 21600000).toISOString(), image_url: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80', reading_time: 5 },
  { id: '8', title: 'Apple Unveils Holographic iPhone with Neural Interface Technology', excerpt: 'The tech giant has announced its most revolutionary product to date — a holographic display device that can be controlled by thought through a proprietary neural interface.', category: 'TECHNOLOGY', author: 'Jennifer Walsh', published_at: new Date(Date.now() - 25200000).toISOString(), image_url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80', reading_time: 4 },
  { id: '9', title: 'EU Passes Landmark Digital Privacy Law Targeting Big Tech', excerpt: 'The European Parliament has unanimously passed the Digital Rights Act, which imposes strict data collection limits and gives users complete ownership of their digital footprint.', category: 'WORLD', author: 'Helene Dubois', published_at: new Date(Date.now() - 28800000).toISOString(), image_url: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80', reading_time: 6 },
];

const TRENDING_TAGS = ['#Election2026', '#AI', '#ClimateChange', '#WorldCup', '#Economy', '#HealthCare', '#SpaceExploration', '#CryptoMarkets'];

export default function Home({ onAuthRequired }) {
  const { region, switchRegion } = useRegion();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchArticles({ limit: 20, region })
      .then(data => {
        if (data === null) {
          // Supabase not configured — use mock data
          setArticles(MOCK_ARTICLES);
        } else {
          // Real Supabase response (could be empty array for India)
          setArticles(data);
        }
      })
      .catch(() => setArticles(MOCK_ARTICLES))
      .finally(() => setLoading(false));
  }, [region]);

  const hero = articles[0];
  const topStories = articles.slice(1, 6);
  const editorsPicks = articles.slice(1, 4);
  const techArticles = articles.filter(a => a.category === 'TECHNOLOGY' || a.category === 'Technology').slice(0, 3);
  const worldArticles = articles.filter(a => a.category === 'WORLD' || a.category === 'World').slice(0, 3);
  const miniStories = articles.slice(4, 7);

  if (loading) return (
    <div className="loading-spinner"><div className="spinner" /></div>
  );

  // ─── India Coming Soon ───────────────────────────────────────────────────────
  if (region === 'IN' && articles.length === 0) {
    return (
      <main>
        <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🇮🇳</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 800, color: 'var(--dark)', marginBottom: 12 }}>
            India Edition — Coming Soon
          </h2>
          <p style={{ fontSize: 16, color: 'var(--grey)', maxWidth: 480, margin: '0 auto 28px' }}>
            We're working on bringing you the best of Indian news — politics, business, cricket, tech, and more. Stay tuned!
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {['#IndianPolitics', '#CricketNews', '#StartupIndia', '#BollywoodBuzz', '#INMarkets'].map(tag => (
              <span key={tag} className="tag-pill" style={{ fontSize: 13 }}>{tag}</span>
            ))}
          </div>
          <div style={{
            marginTop: 48,
            background: 'linear-gradient(135deg, var(--red) 0%, var(--red-dark) 100%)',
            borderRadius: 'var(--radius-md)',
            padding: '28px 32px',
            maxWidth: 420,
            margin: '48px auto 0',
            color: 'var(--white)',
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.7, marginBottom: 8 }}>
              In the meantime
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600, marginBottom: 16 }}>
              Switch to World Edition for global coverage
            </div>
            <button
              onClick={() => switchRegion('WORLD')}
              style={{
                background: 'var(--white)', color: 'var(--red)',
                fontWeight: 700, fontSize: 13, letterSpacing: 1,
                textTransform: 'uppercase', padding: '10px 24px',
                borderRadius: 'var(--radius)', cursor: 'pointer',
              }}
            >
              🌍 Switch to World
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="container">
        {/* ─── Hero + Sidebar ─────────────────────────────────────────── */}
        <div className="main-layout">
          <div>
            {hero && <ArticleCard article={hero} size="hero" onAuthRequired={onAuthRequired} />}
            <div style={{marginTop:24}}>
              {topStories.slice(0, 2).map(a => (
                <ArticleCard key={a.id} article={a} size="list" onAuthRequired={onAuthRequired} />
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-section">
              <div className="sidebar-title">Top Stories</div>
              {topStories.map(a => (
                <ArticleCard key={a.id} article={a} size="list" onAuthRequired={onAuthRequired} />
              ))}
            </div>
            <div className="sidebar-section">
              <div className="sidebar-title">Trending Topics</div>
              <div className="tags-grid">
                {TRENDING_TAGS.map(tag => (
                  <span key={tag} className="tag-pill">{tag}</span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* ─── Editor's Picks ─────────────────────────────────────────── */}
        <section className="editors-section">
          <div className="section-header">
            <div className="section-bar" />
            <div className="section-title">Editor's Picks</div>
          </div>
          <div className="cards-grid">
            {editorsPicks.map(a => (
              <ArticleCard key={a.id} article={a} size="medium" onAuthRequired={onAuthRequired} />
            ))}
          </div>
        </section>

        {/* ─── Technology ─────────────────────────────────────────────── */}
        {techArticles.length > 0 && (
          <section className="category-section">
            <div className="section-header">
              <div className="section-bar" />
              <div className="section-title">Technology</div>
            </div>
            <div className="category-grid">
              <div className="feature-card" onClick={() => {}}>
                <div className="feature-card-img">
                  <img src={techArticles[0].image_url} alt={techArticles[0].title} loading="lazy" />
                </div>
                {techArticles[0].category && <span className="category-tag">{techArticles[0].category}</span>}
                <h3 className="feature-card-title">{techArticles[0].title}</h3>
                <p className="card-excerpt">{techArticles[0].excerpt}</p>
                <div className="article-meta article-meta-dark" style={{fontSize:12}}>
                  <span>{techArticles[0].author}</span>
                </div>
              </div>
              <div className="mini-stories">
                {techArticles.slice(1).map(a => (
                  <ArticleCard key={a.id} article={a} size="mini" onAuthRequired={onAuthRequired} />
                ))}
                {miniStories.map(a => (
                  <ArticleCard key={a.id} article={a} size="mini" onAuthRequired={onAuthRequired} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ─── World News ─────────────────────────────────────────────── */}
        {worldArticles.length > 0 && (
          <section className="category-section">
            <div className="section-header">
              <div className="section-bar" />
              <div className="section-title">World</div>
            </div>
            <div className="cards-grid">
              {worldArticles.map(a => (
                <ArticleCard key={a.id} article={a} size="medium" onAuthRequired={onAuthRequired} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
