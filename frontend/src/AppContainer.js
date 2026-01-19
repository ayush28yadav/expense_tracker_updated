import React from 'react';
import { useAuth } from './context/AuthContext';
import { AuthForm } from './components/AuthForm';
import App from './App';

export function AppContainer() {
  const { token, logout } = useAuth();

  if (!token) {
    return <AuthForm />;
  }

  return <App onLogout={logout} />;
}

export default AppContainer;
