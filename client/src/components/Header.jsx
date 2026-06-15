import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RegionToggle from './RegionToggle';

const CATEGORIES = ['Politics', 'Business', 'Technology', 'Sports', 'World', 'Science', 'Health', 'Entertainment'];

export default function Header({ onAuthOpen }) {
  const { user, signOut } = useAuth();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) { navigate(`/search?q=${encodeURIComponent(search.trim())}`); setSearch(''); setMenuOpen(false); }
  };

  const initial = user?.user_metadata?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?';

  return (
    <>
      <header className="header">
        <div className="container">
          <div className="header-inner">
            {/* Logo */}
            <Link to="/" className="logo">
              <div className="logo-icon">P</div>
              <div className="logo-text">Pulse News<br/>Network</div>
            </Link>

            {/* Desktop Nav */}
            <nav className="nav">
              {CATEGORIES.map(cat => (
                <Link key={cat} to={`/category/${cat.toLowerCase()}`} className="nav-link">{cat}</Link>
              ))}
            </nav>

            {/* Search */}
            <form className="search-box" onSubmit={handleSearch}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
              </svg>
              <input type="text" placeholder="Search stories…" value={search} onChange={e => setSearch(e.target.value)} />
            </form>

            {/* Region Toggle */}
            <RegionToggle />

            {/* Auth */}
            {user ? (
              <div className="user-menu" ref={dropdownRef}>
                <div className="user-avatar" onClick={() => setDropdownOpen(!dropdownOpen)} id="user-avatar-btn">{initial}</div>
                {dropdownOpen && (
                  <div className="user-dropdown">
                    <button onClick={() => { navigate('/bookmarks'); setDropdownOpen(false); }}>
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                      </svg>
                      My Bookmarks
                    </button>
                    <button className="signout" onClick={() => { signOut(); setDropdownOpen(false); }}>
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                      </svg>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button className="btn-signin" onClick={onAuthOpen} id="signin-btn">Sign In</button>
            )}

            {/* Hamburger */}
            <button className="hamburger" onClick={() => setMenuOpen(true)} id="hamburger-btn">
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <>
          <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)} />
          <div className="mobile-menu">
            <div className="mobile-menu-header">
              <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
                <div className="logo-icon">P</div>
                <div className="logo-text">Pulse News<br/>Network</div>
              </Link>
              <button onClick={() => setMenuOpen(false)} style={{color:'rgba(255,255,255,0.7)'}}>
                <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
            <form className="mobile-search" onSubmit={handleSearch}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
              </svg>
              <input type="text" placeholder="Search stories…" value={search} onChange={e => setSearch(e.target.value)} />
            </form>
            <div className="category-pills">
              {CATEGORIES.map(cat => (
                <Link key={cat} to={`/category/${cat.toLowerCase()}`} className="category-pill" onClick={() => setMenuOpen(false)}>{cat}</Link>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
