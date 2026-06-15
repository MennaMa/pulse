import React from 'react';
import { useNavigate } from 'react-router-dom';
import BookmarkButton from './BookmarkButton';
import { format } from 'date-fns';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80';

export default function ArticleCard({ article, size = 'medium', onAuthRequired, dark = false }) {
  const navigate = useNavigate();
  const go = () => navigate(`/article/${article.id}`);
  const date = article.published_at ? format(new Date(article.published_at), 'MMM d, yyyy') : '';

  if (size === 'hero') {
    return (
      <div className="hero-card" onClick={go} id={`hero-${article.id}`}>
        <img src={article.image_url || PLACEHOLDER} alt={article.title} loading="lazy" />
        <div className="hero-overlay" />
        <div className="hero-content">
          {article.category && <span className="category-tag">{article.category}</span>}
          <h2 className="hero-title">{article.title}</h2>
          <p className="hero-excerpt">{article.excerpt}</p>
          <div className="article-meta">
            <span>{article.author || 'Staff Reporter'}</span>
            <span>•</span>
            <span>{date}</span>
            <BookmarkButton articleId={article.id} onAuthRequired={onAuthRequired} />
          </div>
        </div>
      </div>
    );
  }

  if (size === 'list') {
    return (
      <div className="story-item" onClick={go} id={`list-${article.id}`}>
        <div className="story-thumb">
          <img src={article.image_url || PLACEHOLDER} alt={article.title} loading="lazy" />
        </div>
        <div className="story-info">
          {article.category && <span className="category-tag" style={{fontSize:9, padding:'2px 7px', marginBottom:5}}>{article.category}</span>}
          <div className="story-title">{article.title}</div>
          <div className="story-meta">
            <span>{article.author || 'Staff Reporter'}</span>
            <span>•</span>
            <span>{date}</span>
          </div>
        </div>
      </div>
    );
  }

  if (size === 'mini') {
    return (
      <div className="mini-story" onClick={go} id={`mini-${article.id}`}>
        {article.category && <span className="category-tag" style={{fontSize:9, padding:'2px 7px', marginBottom:5}}>{article.category}</span>}
        <div className="mini-title">{article.title}</div>
        <div className="story-meta article-meta-dark">
          <span>{article.author || 'Staff Reporter'}</span>
          <span>•</span>
          <span>{date}</span>
        </div>
      </div>
    );
  }

  // Default medium card
  return (
    <div className="card" onClick={go} id={`card-${article.id}`}>
      <div className="card-img">
        <img src={article.image_url || PLACEHOLDER} alt={article.title} loading="lazy" />
      </div>
      {article.category && <span className="category-tag">{article.category}</span>}
      <div style={{marginTop:8}}>
        <h3 className="card-title">{article.title}</h3>
        <p className="card-excerpt">{article.excerpt}</p>
        <div className={`article-meta ${dark ? '' : 'article-meta-dark'}`} style={{marginTop:8}}>
          <span>{article.author || 'Staff Reporter'}</span>
          <span>•</span>
          <span>{date}</span>
          <BookmarkButton articleId={article.id} onAuthRequired={onAuthRequired} />
        </div>
      </div>
    </div>
  );
}
