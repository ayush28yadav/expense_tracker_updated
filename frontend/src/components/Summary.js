import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';
import { useRefresh } from '../context/RefreshContext';

const CATEGORY_ICONS = {
  Food: 'Food',
  Transport: 'Transport',
  Shopping: 'Shopping',
  Entertainment: 'Entertainment',
  Bills: 'Bills',
  Health: 'Health',
  Other: 'Other',
};

export function Summary() {
  const { refreshCount } = useRefresh();
  const [summary, setSummary] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        setIsLoading(true);
        const data = await apiService.getSummary();
        setSummary(data);
      } catch (err) {
        console.error('Failed to load summary:', err);
        setSummary([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, [refreshCount]);

  if (isLoading) {
    return <div className="summary-container"><p>Loading summary...</p></div>;
  }

  if (!summary || summary.length === 0) {
    return null;
  }

  const totalSpent = summary.reduce((sum, item) => sum + item.total, 0) / 100;

  return (
    <div className="summary-container">
      <div className="summary-header">
        <h2>Spending Overview</h2>
        <p>By category</p>
      </div>

      <div className="summary-cards">
        {summary.map((item) => {
          const itemTotalRupees = item.total / 100;
          const percentage = totalSpent > 0 ? (itemTotalRupees / totalSpent) * 100 : 0;

          return (
            <div key={item.category} className="summary-card">
              <div className="card-icon">{CATEGORY_ICONS[item.category] || '📌'}</div>
              <div className="card-content">
                <h3>{item.category}</h3>
                <p className="card-amount">₹{itemTotalRupees.toFixed(2)}</p>
                <p className="card-count">{item.count} transaction{item.count !== 1 ? 's' : ''}</p>
              </div>
              <div className="card-percentage">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
                <span className="percentage-text">{Math.round(percentage)}%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="summary-total">
        <p className="total-label">Total Spending</p>
        <p className="total-value">₹{totalSpent.toFixed(2)}</p>
      </div>
    </div>
  );
}
