import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { RegionProvider } from './context/RegionContext';
import Header from './components/Header';
import Ticker from './components/Ticker';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import Category from './pages/Category';
import Article from './pages/Article';
import Search from './pages/Search';
import Bookmarks from './pages/Bookmarks';
import './index.css';

export default function App() {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <AuthProvider>
      <RegionProvider>
        <BrowserRouter>
          <Header onAuthOpen={() => setAuthOpen(true)} />
          <Ticker />

          <Routes>
            <Route path="/" element={<Home onAuthRequired={() => setAuthOpen(true)} />} />
            <Route path="/category/:slug" element={<Category onAuthRequired={() => setAuthOpen(true)} />} />
            <Route path="/article/:id" element={<Article onAuthRequired={() => setAuthOpen(true)} />} />
            <Route path="/search" element={<Search onAuthRequired={() => setAuthOpen(true)} />} />
            <Route path="/bookmarks" element={<Bookmarks onAuthRequired={() => setAuthOpen(true)} />} />
          </Routes>

          <Footer />

          {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
        </BrowserRouter>
      </RegionProvider>
    </AuthProvider>
  );
}
