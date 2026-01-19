import React, { createContext, useContext, useState } from 'react';

const RefreshContext = createContext(null);

export function RefreshProvider({ children }) {
  const [refreshCount, setRefreshCount] = useState(0);

  const refresh = () => {
    setRefreshCount((prev) => prev + 1);
  };

  return (
    <RefreshContext.Provider value={{ refreshCount, refresh }}>
      {children}
    </RefreshContext.Provider>
  );
}

export function useRefresh() {
  const context = useContext(RefreshContext);
  if (!context) {
    throw new Error('useRefresh must be used within RefreshProvider');
  }
  return context;
}
