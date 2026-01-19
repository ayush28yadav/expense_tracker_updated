import React, { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService';
import { useRefresh } from '../context/RefreshContext';

export function ExpenseList() {
  const { refreshCount } = useRefresh();
  const [expenses, setExpenses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [isLoading, setIsLoading] = useState(false);

  const loadExpenses = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = selectedCategory ? { category: selectedCategory, sort: 'date_desc' } : { sort: 'date_desc' };
      const data = await apiService.getExpenses(params);
      setExpenses(data);
    } catch (err) {
      console.error('Failed to load expenses:', err);
      setExpenses([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadExpenses();
  }, [refreshCount]);

  useEffect(() => {
    loadExpenses();
  }, [selectedCategory]);

  const handleDelete = async (id) => {
    try {
      setIsLoading(true);
      await apiService.deleteExpense(id);
      await loadExpenses();
    } catch (err) {
      console.error('Failed to delete expense:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const uniqueCategories = [...new Set(expenses.map((exp) => exp.category))].sort();

  if (isLoading) {
    return (
      <div className="expense-list-container">
        <div className="list-header">
          <h2>Transactions</h2>
        </div>
        <p style={{ padding: '20px', textAlign: 'center' }}>Loading expenses...</p>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <h3>No expenses yet</h3>
        <p>Start tracking by adding your first expense above</p>
      </div>
    );
  }

  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0) / 100;

  const sortedExpenses = [...expenses].sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
  });

  return (
    <div className="expense-list-container">
      <div className="list-header">
        <div className="header-content">
          <h2>Transactions</h2>
          <p>Your expense history</p>
        </div>

        <div className="filters">
          <div className="filter-group">
            <label htmlFor="category-filter">Filter</label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-input"
            >
              <option value="">All Categories</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="sort-order">Sort</label>
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="form-input"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      <div className="expenses-table-wrapper">
        <table className="expenses-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th className="amount-column">Amount</th>
              <th className="action-column">Action</th>
            </tr>
          </thead>
          <tbody>
            {sortedExpenses.map((expense) => (
              <tr key={expense.id} className="expense-row">
                <td className="date-cell">
                  {new Date(expense.date).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </td>
                <td className="category-cell">
                  <span className="category-badge">{expense.category}</span>
                </td>
                <td className="description-cell">{expense.description || '—'}</td>
                <td className="amount-cell">
                  <span className="amount-value">₹{(expense.amount / 100).toFixed(2)}</span>
                </td>
                <td className="action-cell">
                  <button
                    onClick={() => handleDelete(expense.id)}
                    disabled={isLoading}
                    className="btn btn-delete btn-sm"
                    title="Delete expense"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="total-section">
        <div className="total-info">
          <span className="total-label">Total</span>
          <span className="total-amount">₹{total.toFixed(2)}</span>
        </div>
        <p className="total-count">{expenses.length} transaction{expenses.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}
