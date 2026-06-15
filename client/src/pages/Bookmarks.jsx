import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchBookmarks } from '../lib/api';
import ArticleCard from '../components/ArticleCard';

export default function Bookmarks({ onAuthRequired }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    fetchBookmarks(user.id)
      .then(data => setBookmarks(data || []))
      .catch(() => setBookmarks([]))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  if (!user) return null;
  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <main>
      <div className="container" style={{padding:'32px 24px'}}>
        <div style={{borderBottom:'2px solid var(--grey-border)', marginBottom:28, paddingBottom:16}}>
          <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:6}}>
            <div className="section-bar" />
            <svg width="16" height="16" fill="none" stroke="var(--red)" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
          </div>
          <h1 style={{fontFamily:'var(--font-serif)', fontSize:30, fontWeight:800}}>My Bookmarks</h1>
          <p style={{color:'var(--grey)', marginTop:6, fontSize:14}}>
            {bookmarks.length} saved {bookmarks.length === 1 ? 'story' : 'stories'}
          </p>
        </div>

        {bookmarks.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" fill="none" stroke="var(--grey-light)" strokeWidth="1.5" viewBox="0 0 24 24" style={{margin:'0 auto 16px'}}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
            <h3>No bookmarks yet</h3>
            <p>Click the bookmark icon on any article to save it here.</p>
          </div>
        ) : (
          <div className="results-grid">
            {bookmarks.map(a => a && (
              <ArticleCard key={a.id} article={a} size="medium" onAuthRequired={onAuthRequired} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
