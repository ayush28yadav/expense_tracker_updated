import { query, queryOne, queryAll } from '../database.js';

export const expenseController = {
  async createExpense(req, res) {
    try {
      const { amount, category, description, date } = req.body;
      const idempotencyKey = req.headers['x-idempotency-key'];

      if (!amount || !category || !date)
        return res.status(400).json({ error: 'Missing required fields: amount, category, date' });

      if (typeof amount !== 'number' || amount <= 0)
        return res.status(400).json({ error: 'Amount must be a positive number' });

      if (isNaN(Date.parse(date)))
        return res.status(400).json({ error: 'Invalid date format' });

      if (idempotencyKey) {
        const existing = await queryOne(
          'SELECT * FROM expenses WHERE idempotency_key = ? AND user_id = ?',
          [idempotencyKey, req.userId]
        );
        if (existing) return res.status(200).json(existing);
      }

      const paisaAmount = Math.round(amount * 100);

      const result = await query(
        `INSERT INTO expenses (user_id, amount, category, description, date, idempotency_key)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.userId, paisaAmount, category, description || null, date, idempotencyKey || null]
      );

      const expense = await queryOne('SELECT * FROM expenses WHERE id = ?', [result.id]);
      res.status(201).json(expense);

    } catch (err) {
      console.error('Error creating expense:', err);
      res.status(500).json({ error: 'Failed to create expense' });
    }
  },

  async getExpenses(req, res) {
    try {
      const { category, sort } = req.query;
      let sql = 'SELECT * FROM expenses WHERE user_id = ?';
      const params = [req.userId];

      if (category) {
        sql += ' AND category = ?';
        params.push(category);
      }

      if (sort === 'date_desc' || !sort) sql += ' ORDER BY date DESC, created_at DESC';
      else if (sort === 'date_asc') sql += ' ORDER BY date ASC, created_at ASC';

      const expenses = await queryAll(sql, params);
      res.json(expenses);

    } catch (err) {
      console.error('Error fetching expenses:', err);
      res.status(500).json({ error: 'Failed to fetch expenses' });
    }
  },

  async getSummary(req, res) {
    try {
      const summary = await queryAll(
        `SELECT category, SUM(amount) as total, COUNT(*) as count
         FROM expenses
         WHERE user_id = ?
         GROUP BY category
         ORDER BY total DESC`,
        [req.userId]
      );

      res.json(summary);

    } catch (err) {
      console.error('Error fetching summary:', err);
      res.status(500).json({ error: 'Failed to fetch summary' });
    }
  },

  async deleteExpense(req, res) {
    try {
      const { id } = req.params;

      const expense = await queryOne(
        'SELECT * FROM expenses WHERE id = ? AND user_id = ?',
        [id, req.userId]
      );

      if (!expense)
        return res.status(404).json({ error: 'Expense not found' });

      await query('DELETE FROM expenses WHERE id = ?', [id]);

      res.json({ message: 'Expense deleted' });

    } catch (err) {
      console.error('Error deleting expense:', err);
      res.status(500).json({ error: 'Failed to delete expense' });
    }
  },
};

export default expenseController;
