import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { financeController } from './finance.controller.js';
import { createExpenseSchema, upsertBudgetSchema } from './finance.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/summary', financeController.getSummary);
router.get('/expenses', financeController.listExpenses);
router.post('/expenses', validate(createExpenseSchema), financeController.createExpense);
router.delete('/expenses/:id', financeController.deleteExpense);
router.put('/budgets', validate(upsertBudgetSchema), financeController.upsertBudget);
router.delete('/budgets/:id', financeController.deleteBudget);

export default router;
