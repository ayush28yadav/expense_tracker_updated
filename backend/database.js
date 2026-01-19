import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'expense_tracker.db');

let db = null;

export function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) return reject(err);

      console.log('Connected to SQLite database');
      createTables().then(resolve).catch(reject);
    });
  });
}

function createTables() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {

      db.run(
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => { if (err) return reject(err); }
      );

      db.run(
        `CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          amount INTEGER NOT NULL CHECK (amount > 0),
          category TEXT NOT NULL,
          description TEXT,
          date TEXT NOT NULL,
          idempotency_key TEXT UNIQUE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        (err) => { if (err) return reject(err); }
      );

      db.run(
        `CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id)`,
        (err) => { if (err) return reject(err); }
      );

      db.run(
        `CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date)`,
        (err) => { if (err) return reject(err); }
      );

      db.run(
        `CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category)`,
        (err) => {
          if (err) return reject(err);
          console.log('Database tables created successfully');
          resolve();
        }
      );
    });
  });
}

export function getDatabase() {
  return db;
}

export function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

export function queryOne(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

export function queryAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

export const runAsync = query;
export const getAsync = queryOne;
export const allAsync = queryAll;
