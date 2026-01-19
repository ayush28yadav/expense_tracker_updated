import express from 'express';
import { authMiddleware } from '../auth.js';
import { expenseController } from '../controllers/expenseController.js';

const router = express.Router();

router.post('/', authMiddleware, expenseController.createExpense);
router.get('/', authMiddleware, expenseController.getExpenses);
router.get('/summary/by-category', authMiddleware, expenseController.getSummary);
router.delete('/:id', authMiddleware, expenseController.deleteExpense);

export default router;
