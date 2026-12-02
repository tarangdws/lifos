import { useState } from 'react';
import { Columns3, List, Plus, Trash2 } from 'lucide-react';
import { queueOfflineMutation } from '@/lib/sync';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useGetTasksQuery,
  useUpdateTaskMutation,
} from '../api/tasksApi';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

const PRIORITY_VARIANTS = {
  low: 'secondary',
  medium: 'outline',
  high: 'warning',
  urgent: 'destructive',
};

export function TasksPage() {
  const { data, isLoading } = useGetTasksQuery();
  const [createTask, { isLoading: creating }] = useCreateTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  const [view, setView] = useState('list');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [offlineMsg, setOfflineMsg] = useState('');

  const tasks = data?.data?.tasks || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setOfflineMsg('');

    const payload = { title: title.trim(), priority };
    if (!navigator.onLine) {
      await queueOfflineMutation({ entity: 'task', action: 'create', payload });
      setTitle('');
      setOfflineMsg('Saved offline — will sync automatically when back online.');
      return;
    }

    await createTask(payload).unwrap();
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-sm text-muted-foreground">Manage your tasks in List or Kanban view</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
          <Button
            size="sm"
            variant={view === 'list' ? 'default' : 'ghost'}
            onClick={() => setView('list')}
          >
            <List className="h-4 w-4" />
            List
          </Button>
          <Button
            size="sm"
            variant={view === 'kanban' ? 'default' : 'ghost'}
            onClick={() => setView('kanban')}
          >
            <Columns3 className="h-4 w-4" />
            Kanban
          </Button>
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <Button type="submit" disabled={creating}>
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </form>

      {offlineMsg && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          {offlineMsg}
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading tasks...</p>
      ) : view === 'list' ? (
        <Card>
          <CardContent className="divide-y p-0">
            {tasks.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">No tasks yet. Add your first task above.</p>
            ) : (
              tasks.map((task) => (
                <div key={task._id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={task.status === 'done'}
                      onChange={() =>
                        updateTask({
                          id: task._id,
                          status: task.status === 'done' ? 'todo' : 'done',
                        })
                      }
                      className="h-4 w-4 accent-primary cursor-pointer"
                    />
                    <span
                      className={`truncate text-sm font-medium ${
                        task.status === 'done' ? 'line-through text-muted-foreground' : ''
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={PRIORITY_VARIANTS[task.priority] || 'outline'} className="capitalize">
                      {task.priority}
                    </Badge>
                    <select
                      value={task.status}
                      onChange={(e) => updateTask({ id: task._id, status: e.target.value })}
                      className="h-7 rounded-md border bg-background px-2 text-xs"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteTask(task._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <Card key={col.key}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{col.label}</CardTitle>
                    <Badge variant="secondary">{colTasks.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {colTasks.map((task) => (
                    <div key={task._id} className="rounded-lg border bg-background p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium">{task.title}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => deleteTask(task._id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge variant={PRIORITY_VARIANTS[task.priority] || 'outline'} className="capitalize">
                          {task.priority}
                        </Badge>
                        <select
                          value={task.status}
                          onChange={(e) => updateTask({ id: task._id, status: e.target.value })}
                          className="h-6 rounded border bg-background px-1.5 text-[11px]"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <p className="text-xs text-muted-foreground">No tasks in {col.label}</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
