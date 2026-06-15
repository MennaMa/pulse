import React from 'react';
import { useRegion } from '../context/RegionContext';

export default function RegionToggle() {
  const { region, switchRegion } = useRegion();

  return (
    <div className="region-toggle" title="Switch news region">
      <button
        id="region-india-btn"
        className={`region-btn ${region === 'IN' ? 'active' : ''}`}
        onClick={() => switchRegion('IN')}
      >
        🇮🇳 India
      </button>
      <button
        id="region-world-btn"
        className={`region-btn ${region === 'WORLD' ? 'active' : ''}`}
        onClick={() => switchRegion('WORLD')}
      >
        🌍 World
      </button>
    </div>
  );
}
