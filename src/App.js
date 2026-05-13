import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import './App.css';
import logo from './dukane.png';
import nicolas from './dukaneOwner.webp';

const SHEET_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTeypzi3HzrGv-xg1pKJKCnZm28_i7-w9hOLJq8FpcHDhJkeUNFPYNSLFhPlKEKd2QpHhrPLtqovI6r/pub?output=csv';

function App() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const liveUrl = `${SHEET_URL}&t=${new Date().getTime()}`;
    Papa.parse(liveUrl, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        console.log(results);

        const validData = results.data.filter(
          (row) => row.Description && row.Description.trim() !== '',
        );
        setItems(validData);
        const uniqueCats = [
          'All',
          ...new Set(validData.map((i) => i.Category).filter(Boolean)),
        ];
        setCategories(uniqueCats);
        setLoading(false);
      },
      error: (error) => console.error('Error fetching live data:', error),
    });
  }, []);

  // Fix for the NaN issue: Removes commas and spaces before formatting
  const formatPrice = (priceStr) => {
    if (!priceStr) return '0';
    const cleanPrice = priceStr.toString().replace(/[^0-9.]/g, '');
    const num = parseFloat(cleanPrice);
    return isNaN(num) ? '0' : num.toLocaleString();
  };

  const filteredItems =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.Category === activeCategory);

  if (loading)
    return (
      <div className='loader-container'>
        <div className='spinner'></div>
        <div className='loading-text'>Loading EI دكانة...</div>
      </div>
    );

  return (
    <div className='app-container'>
      <header className='sleek-header'>
        <div className='brand-wrapper'>
          <div className='logo-stack'>
            <img src={logo} alt='Logo' className='main-logo-circle' />
            <div className='owner-badge'>
              <img src={nicolas} alt='Nicolas' className='mini-owner' />
            </div>
          </div>
          <h1>EI دكانة</h1>
          <p className='founder-tag'>By Nicolas</p>
        </div>
      </header>

      <nav className='filter-nav'>
        {categories.map((cat) => (
          <button
            key={cat}
            className={activeCategory === cat ? 'active' : ''}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      <main className='items-list'>
        {filteredItems.map((item, i) => (
          <div key={i} className='item-row'>
            <div className='item-info'>
              <h3>{item.Description}</h3>
              <span className='cat-label'>{item.Category}</span>
            </div>
            <div className='item-price'>
              {formatPrice(item['Price (LBP)'])} <small>LBP</small>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}

export default App;
