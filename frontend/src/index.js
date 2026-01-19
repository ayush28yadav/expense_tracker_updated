import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { RefreshProvider } from './context/RefreshContext';
import AppContainer from './AppContainer';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <RefreshProvider>
        <AppContainer />
      </RefreshProvider>
    </AuthProvider>
  </React.StrictMode>
);
