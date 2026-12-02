import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Calculator, Plus, Trash2, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMinorCurrency } from '@/lib/currency';
import {
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
  useGetExpensesQuery,
  useGetFinanceSummaryQuery,
  useUpsertBudgetMutation,
} from '../api/financeApi';

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Utilities', 'Shopping', 'Health', 'Salary', 'Freelance', 'Other'];
const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

export function FinancePage() {
  const userCurrency = useSelector((state) => state.auth.user?.preferences?.currency) || 'INR';
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));

  const { data: summaryRes } = useGetFinanceSummaryQuery({ month, displayCurrency: userCurrency });
  const { data: expensesRes } = useGetExpensesQuery({ month, displayCurrency: userCurrency });
  const [createExpense, { isLoading: adding }] = useCreateExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();
  const [upsertBudget] = useUpsertBudgetMutation();

  // Transaction form
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [txCurrency, setTxCurrency] = useState(userCurrency);
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');

  // Budget form
  const [budgetCat, setBudgetCat] = useState('Food');
  const [budgetLimit, setBudgetLimit] = useState('');

  // EMI Calculator
  const [principal, setPrincipal] = useState('500000');
  const [annualRate, setAnnualRate] = useState('8.5');
  const [tenureMonths, setTenureMonths] = useState('36');

  const summary = summaryRes?.data;
  const expenses = expensesRes?.data?.expenses || [];

  const emiResult = useMemo(() => {
    const P = Number(principal) || 0;
    const r = (Number(annualRate) || 0) / 12 / 100;
    const n = Number(tenureMonths) || 1;
    if (P <= 0 || n <= 0) return { emi: 0, total: 0, interest: 0 };
    if (r === 0) return { emi: P / n, total: P, interest: 0 };
    const factor = Math.pow(1 + r, n);
    const emi = (P * r * factor) / (factor - 1);
    const total = emi * n;
    return { emi, total, interest: total - P };
  }, [principal, annualRate, tenureMonths]);

  const handleAddTx = async (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    await createExpense({
      type,
      amountMinor: Math.round(num * 100),
      currency: txCurrency,
      category,
      description,
    }).unwrap();
    setAmount('');
    setDescription('');
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const num = Number(budgetLimit);
    if (!num || num <= 0) return;
    await upsertBudget({
      category: budgetCat,
      limitMinor: Math.round(num * 100),
      currency: userCurrency,
      month,
    }).unwrap();
    setBudgetLimit('');
  };

  const chartData = (summary?.byCategory || []).map((c) => ({
    category: c.category,
    amount: Number((c.amountMinor / 100).toFixed(2)),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Finance</h1>
          <p className="text-sm text-muted-foreground">
            Track income, expenses, budgets, and loans in <strong>{userCurrency}</strong>
          </p>
        </div>
        <Input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="w-44"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Income</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 dark:text-emerald-400">
              {formatMinorCurrency(summary?.totalIncomeMinor || 0, userCurrency)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Expenses</CardDescription>
            <CardTitle className="text-2xl text-rose-600 dark:text-rose-400">
              {formatMinorCurrency(summary?.totalExpenseMinor || 0, userCurrency)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Net Balance</CardDescription>
            <CardTitle className="text-2xl">
              {formatMinorCurrency(summary?.netMinor || 0, userCurrency)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-emerald-500" />
              Record Transaction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddTx} className="grid gap-3 sm:grid-cols-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <Input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (e.g. 450)"
              />

              <select
                value={txCurrency}
                onChange={(e) => setTxCurrency(e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (optional)"
                className="sm:col-span-2"
              />

              <div className="sm:col-span-2">
                <Button type="submit" disabled={adding}>
                  <Plus className="h-4 w-4" />
                  Add Transaction
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Spending by Category ({userCurrency})</CardTitle>
          </CardHeader>
          <CardContent className="h-60">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="category" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Add expenses to see category analytics.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Budgets</CardTitle>
            <CardDescription>Set category limits for {month}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSaveBudget} className="flex gap-2">
              <select
                value={budgetCat}
                onChange={(e) => setBudgetCat(e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <Input
                type="number"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                placeholder={`Limit (${userCurrency})`}
              />
              <Button type="submit" size="sm">Save</Button>
            </form>

            <div className="space-y-3">
              {(summary?.budgets || []).map((b) => (
                <div key={b._id} className="space-y-1.5 rounded-lg border p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{b.category}</span>
                    <Badge variant={b.isOverThreshold ? 'destructive' : 'secondary'}>
                      {b.usedPct}%
                    </Badge>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full transition-all ${b.isOverThreshold ? 'bg-destructive' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(100, b.usedPct)}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatMinorCurrency(b.spentMinor, userCurrency)} of{' '}
                    {formatMinorCurrency(b.limitConvertedMinor, userCurrency)}
                  </div>
                </div>
              ))}
              {!(summary?.budgets || []).length && (
                <p className="text-sm text-muted-foreground">No budgets set for this month.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-primary" />
              EMI & Loan Calculator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Loan Amount</Label>
                <Input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Interest (% p.a.)</Label>
                <Input type="number" step="0.1" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Tenure (Months)</Label>
                <Input type="number" value={tenureMonths} onChange={(e) => setTenureMonths(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 pt-2">
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Monthly EMI</div>
                <div className="mt-1 font-semibold">
                  {formatMinorCurrency(Math.round(emiResult.emi * 100), userCurrency)}
                </div>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Total Interest</div>
                <div className="mt-1 font-semibold">
                  {formatMinorCurrency(Math.round(emiResult.interest * 100), userCurrency)}
                </div>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Total Payment</div>
                <div className="mt-1 font-semibold">
                  {formatMinorCurrency(Math.round(emiResult.total * 100), userCurrency)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="divide-y p-0">
          {expenses.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No transactions for {month}.</p>
          ) : (
            expenses.map((tx) => (
              <div key={tx._id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <div className="font-medium">{tx.description || tx.category}</div>
                  <div className="text-xs text-muted-foreground">
                    {tx.category} · {new Date(tx.occurredAt).toLocaleDateString()} · Orig: {tx.currency}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-semibold ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : ''
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatMinorCurrency(tx.convertedAmountMinor, userCurrency)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteExpense(tx._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
