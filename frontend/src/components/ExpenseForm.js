import React, { useState } from 'react';
import apiService from '../services/apiService';
import { useRefresh } from '../context/RefreshContext';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Other'];

export function ExpenseForm() {
  const { refresh } = useRefresh();
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.amount || !formData.category || !formData.date) {
      setError('Amount, category, and date are required');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      setError('Amount must be a positive number');
      return;
    }

    if (amount > 1000000) {
      setError('Amount seems too large. Please check the value');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      await apiService.createExpense({
        amount,
        category: formData.category,
        description: formData.description || null,
        date: formData.date,
      });

      // Reset form
      setFormData({
        amount: '',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });

      // Trigger refresh in other components
      refresh();
    } catch (err) {
      setError(err.message || 'Failed to add expense');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="expense-form-container">
      <div className="form-header">
        <h2>Add New Expense</h2>
        <p>Record a new transaction</p>
      </div>

      <form onSubmit={handleSubmit} className="expense-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="amount">Amount (₹)</label>
            <input
              id="amount"
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              disabled={isLoading}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              disabled={isLoading}
              className="form-input"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              disabled={isLoading}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (Optional)</label>
          <input
            id="description"
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="What was this for?"
            disabled={isLoading}
            className="form-input"
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={isLoading} className="btn btn-primary">
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Adding...
            </>
          ) : (
            'Add Expense'
          )}
        </button>
      </form>
    </div>
  );
}
