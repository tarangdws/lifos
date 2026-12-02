import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowUp,
  ArrowDown,
  Calendar,
  CheckSquare,
  Eye,
  EyeOff,
  Plus,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMinorCurrency } from '@/lib/currency';
import {
  useGetMyDayQuery,
  useGetWidgetsQuery,
  useUpdateWidgetsMutation,
} from '../api/dashboardApi';

export function DashboardPage() {
  const user = useSelector((state) => state.auth.user);
  const { onOpenQuickAdd } = useOutletContext() || {};
  const { data: myDayRes, isLoading: loadingMyDay } = useGetMyDayQuery();
  const { data: widgetsRes } = useGetWidgetsQuery();
  const [updateWidgets, { isLoading: savingWidgets }] = useUpdateWidgetsMutation();

  const [customizing, setCustomizing] = useState(false);
  const [localWidgets, setLocalWidgets] = useState([]);

  useEffect(() => {
    if (widgetsRes?.data?.widgets) {
      setLocalWidgets(widgetsRes.data.widgets);
    }
  }, [widgetsRes]);

  const myDay = myDayRes?.data;
  const currency = user?.preferences?.currency || 'INR';

  const toggleVisibility = (key) => {
    setLocalWidgets((prev) =>
      prev.map((w) => (w.widgetKey === key ? { ...w, isVisible: !w.isVisible } : w))
    );
  };

  const moveWidget = (index, direction) => {
    setLocalWidgets((prev) => {
      const next = [...prev];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next.map((w, idx) => ({ ...w, order: idx }));
    });
  };

  const saveLayout = async () => {
    const payload = localWidgets.map((w, idx) => ({
      widgetKey: w.widgetKey,
      order: idx,
      isVisible: w.isVisible,
      size: w.size || 'md',
    }));
    await updateWidgets(payload).unwrap();
    setCustomizing(false);
  };

  const renderWidget = (widget) => {
    if (!widget.isVisible) return null;

    switch (widget.widgetKey) {
      case 'briefing':
        return (
          <Card key={widget.widgetKey} className="lg:col-span-2 border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Daily Briefing
                </div>
                <CardTitle className="mt-1 text-xl">Good day, {user?.name}</CardTitle>
                <CardDescription className="mt-1">
                  {loadingMyDay
                    ? 'Preparing your daily overview...'
                    : myDay?.briefing?.summary}
                </CardDescription>
              </div>
              <Badge variant="secondary">{myDay?.timezone || user?.preferences?.timezone}</Badge>
            </CardHeader>
          </Card>
        );

      case 'tasks':
        return (
          <Card key={widget.widgetKey}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-indigo-500" />
                <CardTitle>Today&apos;s Tasks</CardTitle>
              </div>
              <Link to="/tasks" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {myDay?.tasks?.length ? (
                <ul className="space-y-2 text-sm">
                  {myDay.tasks.map((t) => (
                    <li key={t._id} className="flex items-center justify-between rounded-lg border px-3 py-2">
                      <span className="truncate">{t.title}</span>
                      <Badge variant="outline" className="capitalize">{t.priority || 'medium'}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No pending tasks for today.</p>
              )}
            </CardContent>
          </Card>
        );

      case 'events':
        return (
          <Card key={widget.widgetKey}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-amber-500" />
                <CardTitle>Upcoming Events</CardTitle>
              </div>
              <Link to="/calendar" className="text-xs text-primary hover:underline">
                Calendar
              </Link>
            </CardHeader>
            <CardContent>
              {myDay?.events?.length ? (
                <ul className="space-y-2 text-sm">
                  {myDay.events.map((ev) => (
                    <li key={ev._id} className="rounded-lg border px-3 py-2">
                      <div className="font-medium truncate">{ev.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(ev.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Your schedule is clear today.</p>
              )}
            </CardContent>
          </Card>
        );

      case 'expenses':
        return (
          <Card key={widget.widgetKey}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-500" />
                <CardTitle>Expense Summary</CardTitle>
              </div>
              <Link to="/finance" className="text-xs text-primary hover:underline">
                Finance
              </Link>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Spent (Month)</div>
                <div className="mt-1 text-base font-semibold">
                  {formatMinorCurrency(myDay?.financeSummary?.totalExpenseMinor || 0, currency)}
                </div>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Income (Month)</div>
                <div className="mt-1 text-base font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatMinorCurrency(myDay?.financeSummary?.totalIncomeMinor || 0, currency)}
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'notes':
        return (
          <Card key={widget.widgetKey}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-indigo-500" />
                <CardTitle>Recent Notes</CardTitle>
              </div>
              <Link to="/notes" className="text-xs text-primary hover:underline">
                All notes
              </Link>
            </CardHeader>
            <CardContent>
              {myDay?.notes?.length ? (
                <ul className="space-y-2 text-sm">
                  {myDay.notes.map((n) => (
                    <li key={n._id} className="rounded-lg border px-3 py-2 truncate">
                      {n.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No recent notes yet.</p>
              )}
            </CardContent>
          </Card>
        );

      case 'quick_actions':
        return (
          <Card key={widget.widgetKey}>
            <CardHeader className="pb-3">
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Jump straight into common workflows</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={onOpenQuickAdd}>
                <Plus className="h-3.5 w-3.5" />
                Quick Add
              </Button>
              <Link to="/tools">
                <Button size="sm" variant="outline">Online Tools</Button>
              </Link>
              <Link to="/settings">
                <Button size="sm" variant="outline">Preferences</Button>
              </Link>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Day</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <Button
          variant={customizing ? 'default' : 'outline'}
          size="sm"
          onClick={() => (customizing ? saveLayout() : setCustomizing(true))}
          disabled={savingWidgets}
        >
          <SlidersHorizontal className="h-4 w-4" />
          {customizing ? (savingWidgets ? 'Saving...' : 'Save Layout') : 'Customize Widgets'}
        </Button>
      </div>

      {customizing && (
        <Card className="border-primary/30 bg-muted/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Widget Layout</CardTitle>
            <CardDescription>Show, hide, or reorder your dashboard widgets</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {localWidgets.map((w, idx) => (
              <div key={w.widgetKey} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2 text-sm">
                <span className="font-medium">{w.title}</span>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => moveWidget(idx, -1)}
                    disabled={idx === 0}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => moveWidget(idx, 1)}
                    disabled={idx === localWidgets.length - 1}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => toggleVisibility(w.widgetKey)}
                  >
                    {w.isVisible ? <Eye className="h-3.5 w-3.5 text-primary" /> : <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {localWidgets.map((widget) => renderWidget(widget))}
      </div>
    </div>
  );
}
