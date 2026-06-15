import React from 'react';

const TICKER_ITEMS = [
  { label: 'BREAKING', text: 'Markets surge to record highs amid strong economic data' },
  { label: 'POLITICS', text: 'Senate passes landmark infrastructure bill with bipartisan support' },
  { label: 'TECH', text: 'Major AI breakthrough announced by leading research lab' },
  { label: 'SPORTS', text: 'World Cup 2026: Group stage fixtures confirmed' },
  { label: 'BUSINESS', text: 'Federal Reserve signals potential rate cut in Q3' },
  { label: 'WORLD', text: 'G7 leaders agree on new climate commitments at summit' },
];

// Double items for seamless loop
const ALL = [...TICKER_ITEMS, ...TICKER_ITEMS];

export default function Ticker() {
  return (
    <div className="ticker-bar">
      <div className="ticker-label">Live</div>
      <div style={{overflow:'hidden', flex:1}}>
        <div className="ticker-track">
          {ALL.map((item, i) => (
            <div key={i} className="ticker-item">
              <span>{item.label}</span>{item.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
