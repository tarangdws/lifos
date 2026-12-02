import { useState } from 'react';
import { Check, Flame, Plus, Target, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useCheckInHabitMutation,
  useCreateGoalMutation,
  useCreateHabitMutation,
  useDeleteGoalMutation,
  useDeleteHabitMutation,
  useGetGoalsQuery,
  useGetHabitsQuery,
  useUpdateGoalMutation,
} from '../api/habitsGoalsApi';

export function HabitsGoalsPage() {
  const { data: habitsRes } = useGetHabitsQuery();
  const { data: goalsRes } = useGetGoalsQuery();
  const [createHabit] = useCreateHabitMutation();
  const [checkInHabit] = useCheckInHabitMutation();
  const [deleteHabit] = useDeleteHabitMutation();
  const [createGoal] = useCreateGoalMutation();
  const [updateGoal] = useUpdateGoalMutation();
  const [deleteGoal] = useDeleteGoalMutation();

  const [habitTitle, setHabitTitle] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('100');
  const [errorMsg, setErrorMsg] = useState('');

  const habits = habitsRes?.data?.habits || [];
  const goals = goalsRes?.data?.goals || [];
  const todayStr = new Date().toISOString().slice(0, 10);

  const handleAddHabit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!habitTitle.trim()) return;
    try {
      await createHabit({ title: habitTitle.trim() }).unwrap();
      setHabitTitle('');
    } catch (err) {
      setErrorMsg(err?.data?.error?.message || 'Could not create habit');
    }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!goalTitle.trim()) return;
    try {
      await createGoal({ title: goalTitle.trim(), targetValue: Number(goalTarget) || 100 }).unwrap();
      setGoalTitle('');
    } catch (err) {
      setErrorMsg(err?.data?.error?.message || 'Could not create goal');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Habits & Goals</h1>
        <p className="text-sm text-muted-foreground">Build daily streaks and track long-term milestones</p>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-800 dark:text-amber-300">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-500" />
              Daily Habits
            </CardTitle>
            <CardDescription>Free plan: up to 5 active habits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddHabit} className="flex gap-2">
              <Input
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                placeholder="New daily habit..."
              />
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </form>

            <div className="space-y-2">
              {habits.map((habit) => {
                const doneToday = habit.completedDates?.includes(todayStr);
                return (
                  <div key={habit._id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Button
                        size="icon"
                        variant={doneToday ? 'default' : 'outline'}
                        className="h-8 w-8 shrink-0"
                        onClick={() => checkInHabit({ id: habit._id, date: todayStr })}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{habit.title}</div>
                        <div className="text-xs text-muted-foreground">
                          Streak: {habit.streakCurrent}d · Best: {habit.streakBest}d
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteHabit(habit._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
              {habits.length === 0 && <p className="text-sm text-muted-foreground">No habits added yet.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-indigo-500" />
              Goals
            </CardTitle>
            <CardDescription>Free plan: up to 3 active goals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddGoal} className="flex gap-2">
              <Input
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="New goal..."
                className="flex-1"
              />
              <Input
                type="number"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="Target"
                className="w-24"
              />
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </form>

            <div className="space-y-3">
              {goals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
                return (
                  <div key={goal._id} className="rounded-lg border p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium truncate">{goal.title}</span>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="secondary">{pct}%</Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() =>
                            updateGoal({
                              id: goal._id,
                              currentValue: Math.min(goal.targetValue, goal.currentValue + Math.ceil(goal.targetValue * 0.1)),
                            })
                          }
                        >
                          +10%
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => deleteGoal(goal._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              {goals.length === 0 && <p className="text-sm text-muted-foreground">No goals added yet.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
