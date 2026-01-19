import React from 'react';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { Summary } from './components/Summary';
import './App.css';

function App({ onLogout }) {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Expense Tracker</h1>
        <button onClick={onLogout} className="logout-btn">
          Logout
        </button>
      </header>

      <div className="app-main">
        <ExpenseForm />
        <Summary />
        <ExpenseList />
      </div>

      <footer className="app-footer">
        <p>Expense Tracker © 2026 • All data is securely stored</p>
      </footer>
    </div>
  );
}

export default App;
