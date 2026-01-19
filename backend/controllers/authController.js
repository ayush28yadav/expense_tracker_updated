import bcrypt from 'bcrypt';
import { query, queryOne } from '../database.js';
import { generateToken } from '../auth.js';

export const authController = {
  async register(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password)
        return res.status(400).json({ error: 'Username and password required' });

      if (password.length < 4)
        return res.status(400).json({ error: 'Password must be at least 4 characters' });

      try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await query(
          'INSERT INTO users (username, password) VALUES (?, ?)',
          [username, hashedPassword]
        );

        const token = generateToken(result.id);

        res.cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        res.status(201).json({ userId: result.id });

      } catch (err) {
        if (err.message.includes('UNIQUE constraint failed'))
          return res.status(409).json({ error: 'Username already exists' });

        throw err;
      }

    } catch (err) {
      console.error('Error registering user:', err);
      res.status(500).json({ error: 'Failed to register' });
    }
  },

  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password)
        return res.status(400).json({ error: 'Username and password required' });

      const user = await queryOne('SELECT * FROM users WHERE username = ?', [username]);

      if (!user)
        return res.status(401).json({ error: 'Invalid credentials' });

      const isCorrect = await bcrypt.compare(password, user.password);
      if (!isCorrect)
        return res.status(401).json({ error: 'Invalid credentials' });

      const token = generateToken(user.id);

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      res.json({ userId: user.id });

    } catch (err) {
      console.error('Error logging in:', err);
      res.status(500).json({ error: 'Failed to login' });
    }
  },

  async logout(req, res) {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  },
};

export default authController;
