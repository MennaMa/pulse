import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchArticleById } from '../lib/api';
import BookmarkButton from '../components/BookmarkButton';
import { format } from 'date-fns';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

// Content is considered incomplete if any of these are true
function isIncomplete(content) {
  if (!content || content.trim().length < 200) return true;
  if (content.includes('ONLY AVAILABLE')) return true;
  if (/\[\+\d+ chars\]/.test(content)) return true;
  if (content.endsWith('…') && content.length < 400) return true;
  return false;
}

// Best displayable text — never show broken/truncated content to user
function getDisplayContent(content, excerpt) {
  if (!isIncomplete(content)) return content;          // full content ✅
  if (excerpt && excerpt.trim().length > 50) return excerpt; // clean excerpt
  return null;                                          // nothing — show CTA only
}

const MOCK_ARTICLE = {
  id: '1',
  title: 'Global Markets Rally as Inflation Data Comes in Below Expectations',
  excerpt: 'Stock markets around the world surged on Thursday after the latest consumer price index showed inflation cooling faster than anticipated.',
  content: `Stock markets around the world surged on Thursday after the latest consumer price index data showed inflation cooling faster than anticipated, raising hopes for Federal Reserve interest rate cuts later this year.\n\nThe S&P 500 climbed 2.3% to close at a record high, while the Nasdaq Composite jumped 3.1% — its biggest single-day gain in over a year.`,
  category: 'BUSINESS',
  author: 'Sarah Mitchell',
  published_at: new Date().toISOString(),
  reading_time: 5,
  image_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&q=80',
};

export default function Article({ onAuthRequired }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState(false);

  useEffect(() => {
    fetchArticleById(id)
      .then(data => {
        const a = data || MOCK_ARTICLE;
        setArticle(a);
        setContent(a.content || a.excerpt || '');
      })
      .catch(() => {
        setArticle(MOCK_ARTICLE);
        setContent(MOCK_ARTICLE.content);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Auto-fetch full content if incomplete
  useEffect(() => {
    if (!article) return;
    if (!isIncomplete(content) ) return;
    if (!article.source_url) return;

    setScraping(true);
    setScrapeError(false);

    fetch(`${API_BASE}/news/scrape?url=${encodeURIComponent(article.source_url)}&id=${article.id}`)
      .then(r => r.json())
      .then(data => {
        if (data.content) {
          setContent(data.content);
          setScraping(false);
        } else {
          setScrapeError(true);
          setScraping(false);
        }
      })
      .catch(() => {
        setScrapeError(true);
        setScraping(false);
      });
  }, [article]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!article) return <div className="empty-state"><h3>Article not found</h3></div>;

  const date = article.published_at ? format(new Date(article.published_at), "MMMM d, yyyy 'at' h:mm a") : '';
  const displayContent = getDisplayContent(content, article.excerpt);
  const paragraphs = displayContent ? displayContent.split('\n\n').filter(Boolean) : [];
  const needsFullArticle = isIncomplete(content) || scrapeError;

  return (
    <main>
      <div className="container">
        <div style={{maxWidth:820, margin:'40px auto', padding:'0 24px'}}>

          {/* Back */}
          <button onClick={() => navigate(-1)} style={{display:'flex', alignItems:'center', gap:6, color:'var(--grey)', fontSize:13, marginBottom:24, transition:'color .2s'}} onMouseOver={e=>e.currentTarget.style.color='var(--red)'} onMouseOut={e=>e.currentTarget.style.color='var(--grey)'}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back
          </button>

          {/* Category */}
          {article.category && <span className="category-tag" style={{marginBottom:16, display:'inline-block'}}>{article.category}</span>}

          {/* Title */}
          <h1 style={{fontFamily:'var(--font-serif)', fontSize:'clamp(24px, 4vw, 36px)', fontWeight:800, lineHeight:1.2, marginBottom:16, color:'var(--dark)'}}>{article.title}</h1>

          {/* Excerpt */}
          {article.excerpt && (
            <p style={{fontSize:18, color:'var(--grey)', lineHeight:1.65, marginBottom:20, fontStyle:'italic'}}>{article.excerpt}</p>
          )}

          {/* Meta */}
          <div style={{display:'flex', alignItems:'center', gap:12, paddingBottom:20, borderBottom:'1px solid var(--grey-border)', marginBottom:28}}>
            <div style={{width:38, height:38, borderRadius:'50%', background:'var(--red)', color:'var(--white)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:16, flexShrink:0}}>
              {(article.author || 'S')[0]}
            </div>
            <div>
              <div style={{fontSize:14, fontWeight:600, color:'var(--dark)'}}>{article.author || 'Staff Reporter'}</div>
              <div style={{fontSize:12, color:'var(--grey)'}}>{date}</div>
            </div>
            {article.reading_time && (
              <span style={{marginLeft:'auto', fontSize:12, color:'var(--grey)', background:'var(--grey-bg)', padding:'4px 10px', borderRadius:20, border:'1px solid var(--grey-border)'}}>
                {article.reading_time} min read
              </span>
            )}
            <BookmarkButton articleId={article.id} onAuthRequired={onAuthRequired} className="" />
          </div>

          {/* Hero Image */}
          {article.image_url && (
            <div style={{borderRadius:'var(--radius-md)', overflow:'hidden', marginBottom:32, aspectRatio:'16/9'}}>
              <img src={article.image_url} alt={article.title} style={{width:'100%', height:'100%', objectFit:'cover'}} />
            </div>
          )}

          {/* Scraping spinner */}
          {scraping && (
            <div style={{display:'flex', alignItems:'center', gap:10, padding:'16px 20px', background:'var(--grey-bg)', borderRadius:'var(--radius)', marginBottom:24, fontSize:14, color:'var(--grey)'}}>
              <div className="spinner" style={{width:16, height:16, borderWidth:2}} />
              Loading full article content…
            </div>
          )}

          {/* Clean content — only show if we have something meaningful */}
          {paragraphs.length > 0 && (
            <div style={{fontSize:17, lineHeight:1.8, color:'#2D2D2D', marginBottom: needsFullArticle ? 28 : 0}}>
              {paragraphs.map((para, i) => (
                <p key={i} style={{marginBottom:22}}>{para}</p>
              ))}
            </div>
          )}

          {/* Read Full Article CTA — shown whenever content is paywalled/truncated */}
          {needsFullArticle && article.source_url && (
            <div style={{
              border: '2px solid var(--grey-border)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              marginTop: paragraphs.length ? 0 : 8,
            }}>
              {/* Top bar */}
              <div style={{
                background: 'linear-gradient(90deg, var(--red) 0%, #c0392b 100%)',
                padding: '10px 24px',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 2,
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.9)',
              }}>
                📰 Full article on original source
              </div>
              {/* Body */}
              <div style={{
                padding: '28px 28px 24px',
                background: 'var(--grey-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
                flexWrap: 'wrap',
              }}>
                <div style={{flex: 1, minWidth: 200}}>
                  <div style={{fontSize: 16, fontWeight: 700, color: 'var(--dark)', marginBottom: 6, fontFamily: 'var(--font-serif)'}}>
                    {article.title}
                  </div>
                  <div style={{fontSize: 13, color: 'var(--grey)'}}>
                    This article is hosted on an external site. Click to read the complete story.
                  </div>
                </div>
                <a
                  href={article.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: 'var(--red)',
                    color: 'var(--white)',
                    fontWeight: 700,
                    fontSize: 14,
                    padding: '14px 28px',
                    borderRadius: 'var(--radius)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 4px 14px rgba(155,44,44,0.3)',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                  onMouseOut={e => e.currentTarget.style.transform = 'none'}
                >
                  Read Full Article
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
                  </svg>
                </a>
              </div>
            </div>
          )}

          {/* Tags */}
          <div style={{borderTop:'1px solid var(--grey-border)', marginTop:36, paddingTop:20, display:'flex', flexWrap:'wrap', gap:8}}>
            {[article.category, 'News', 'Analysis'].filter(Boolean).map(tag => (
              <span key={tag} className="tag-pill">{tag}</span>
            ))}
          </div>

        </div>
      </div>
    </main>
  );
}
