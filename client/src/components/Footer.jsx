import React from 'react';
import { Link } from 'react-router-dom';

const CATEGORIES = ['Politics', 'Business', 'Technology', 'Sports', 'World', 'Science', 'Health', 'Entertainment'];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:14}}>
              <div className="logo-icon">P</div>
              <div style={{fontFamily:'var(--font-serif)', fontSize:16, fontWeight:700, color:'var(--white)'}}>Pulse News Network</div>
            </div>
            <p>Delivering credible, comprehensive news coverage across politics, business, technology, and more. Trusted journalism since 2024.</p>
          </div>
          <div className="footer-col">
            <h4>Sections</h4>
            <ul>
              {CATEGORIES.slice(0, 4).map(c => (
                <li key={c}><Link to={`/category/${c.toLowerCase()}`}>{c}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>More</h4>
            <ul>
              {CATEGORIES.slice(4).map(c => (
                <li key={c}><Link to={`/category/${c.toLowerCase()}`}>{c}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li>About Us</li>
              <li>Editorial Policy</li>
              <li>Careers</li>
              <li>Advertise</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Legal</h4>
            <ul>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Cookie Settings</li>
              <li>Contact Us</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Pulse News Network. All rights reserved.</span>
          <span style={{display:'flex', gap:16}}>
            {['Twitter', 'Facebook', 'Instagram', 'LinkedIn'].map(s => (
              <span key={s} style={{cursor:'pointer', transition:'color .2s'}} onMouseOver={e=>e.target.style.color='var(--white)'} onMouseOut={e=>e.target.style.color=''}>{s}</span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
