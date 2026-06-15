import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { isBookmarked, addBookmark, removeBookmark } from '../lib/api';

export default function BookmarkButton({ articleId, onAuthRequired, className = '' }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !articleId) return;
    isBookmarked(user.id, articleId).then(setSaved).catch(() => {});
  }, [user, articleId]);

  const toggle = async (e) => {
    e.stopPropagation();
    if (!user) { onAuthRequired?.(); return; }
    setLoading(true);
    try {
      if (saved) {
        await removeBookmark(user.id, articleId);
        setSaved(false);
      } else {
        await addBookmark(user.id, articleId);
        setSaved(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button className={`bookmark-btn ${saved ? 'saved' : ''} ${className}`} onClick={toggle} disabled={loading} title={saved ? 'Remove bookmark' : 'Bookmark'}>
      <svg width="16" height="16" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
      </svg>
    </button>
  );
}
