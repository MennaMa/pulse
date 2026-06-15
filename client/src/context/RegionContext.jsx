import React, { createContext, useContext, useState } from 'react';

const RegionContext = createContext(null);

export function RegionProvider({ children }) {
  const [region, setRegion] = useState(
    () => localStorage.getItem('pulse_region') || 'WORLD'
  );

  const switchRegion = (r) => {
    setRegion(r);
    localStorage.setItem('pulse_region', r);
  };

  return (
    <RegionContext.Provider value={{ region, switchRegion }}>
      {children}
    </RegionContext.Provider>
  );
}

export const useRegion = () => useContext(RegionContext);
