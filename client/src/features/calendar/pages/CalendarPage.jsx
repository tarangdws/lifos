import { useEffect, useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Clock, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useCreateEventMutation, useDeleteEventMutation, useGetEventsQuery } from '../api/calendarApi';

export function CalendarPage() {
  const { data, isLoading } = useGetEventsQuery();
  const [createEvent, { isLoading: creating }] = useCreateEventMutation();
  const [deleteEvent] = useDeleteEventMutation();

  const [view, setView] = useState('month');
  const [title, setTitle] = useState('');
  const [startLocal, setStartLocal] = useState(() => new Date().toISOString().slice(0, 16));
  const [endLocal, setEndLocal] = useState(() => new Date(Date.now() + 3600000).toISOString().slice(0, 16));

  // Pomodoro state (25m focus / 5m break)
  const [pomodoroMode, setPomodoroMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const switchPomodoro = (mode) => {
    setRunning(false);
    setPomodoroMode(mode);
    setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const events = data?.data?.events || [];

  const nextUpcoming = useMemo(() => {
    const now = Date.now();
    return events.find((ev) => new Date(ev.startAt).getTime() > now) || null;
  }, [events]);

  const filteredEvents = useMemo(() => {
    const now = new Date();
    return events.filter((ev) => {
      const d = new Date(ev.startAt);
      if (view === 'day') {
        return d.toDateString() === now.toDateString();
      }
      if (view === 'week') {
        const diff = d.getTime() - now.getTime();
        return diff >= -86400000 && diff <= 7 * 86400000;
      }
      return true;
    });
  }, [events, view]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createEvent({
      title: title.trim(),
      startAt: new Date(startLocal).toISOString(),
      endAt: new Date(endLocal).toISOString(),
    }).unwrap();
    setTitle('');
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
          <p className="text-sm text-muted-foreground">Events, countdowns, and Pomodoro focus timer</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
          {['day', 'week', 'month'].map((v) => (
            <Button
              key={v}
              size="sm"
              variant={view === v ? 'default' : 'ghost'}
              className="capitalize"
              onClick={() => setView(v)}
            >
              {v}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-amber-500" />
              Schedule Event
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-4">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event title..."
                className="sm:col-span-2"
              />
              <Input
                type="datetime-local"
                value={startLocal}
                onChange={(e) => setStartLocal(e.target.value)}
              />
              <Input
                type="datetime-local"
                value={endLocal}
                onChange={(e) => setEndLocal(e.target.value)}
              />
              <div className="sm:col-span-4">
                <Button type="submit" size="sm" disabled={creating}>
                  <Plus className="h-4 w-4" />
                  Add Event
                </Button>
              </div>
            </form>

            <div className="space-y-2 pt-2">
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading events...</p>
              ) : filteredEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No events in this {view} view.</p>
              ) : (
                filteredEvents.map((ev) => (
                  <div key={ev._id} className="flex items-center justify-between rounded-lg border px-3 py-2.5">
                    <div>
                      <div className="text-sm font-medium">{ev.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(ev.startAt).toLocaleString()} → {new Date(ev.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteEvent(ev._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Pomodoro Timer
              </CardTitle>
              <CardDescription>Stay focused in 25/5 minute blocks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <div className="flex justify-center gap-2">
                <Button
                  size="sm"
                  variant={pomodoroMode === 'focus' ? 'default' : 'outline'}
                  onClick={() => switchPomodoro('focus')}
                >
                  Focus (25m)
                </Button>
                <Button
                  size="sm"
                  variant={pomodoroMode === 'break' ? 'default' : 'outline'}
                  onClick={() => switchPomodoro('break')}
                >
                  Break (5m)
                </Button>
              </div>
              <div className="text-4xl font-bold tabular-nums tracking-tight">
                {mins}:{secs}
              </div>
              <div className="flex justify-center gap-2">
                <Button size="sm" onClick={() => setRunning((r) => !r)}>
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? 'Pause' : 'Start'}
                </Button>
                <Button size="sm" variant="outline" onClick={() => switchPomodoro(pomodoroMode)}>
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Next Event Countdown</CardTitle>
            </CardHeader>
            <CardContent>
              {nextUpcoming ? (
                <div className="space-y-1">
                  <div className="font-medium text-sm">{nextUpcoming.title}</div>
                  <Badge variant="secondary">
                    In {Math.max(1, Math.round((new Date(nextUpcoming.startAt).getTime() - Date.now()) / 3600000))}h
                  </Badge>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No upcoming events scheduled.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
