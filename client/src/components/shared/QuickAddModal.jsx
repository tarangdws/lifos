import { useState } from 'react';
import { useSelector } from 'react-redux';
import { BellRing, Calendar, CheckSquare, StickyNote, Wallet, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateTaskMutation } from '@/features/tasks/api/tasksApi';
import { useCreateNoteMutation } from '@/features/notes/api/notesApi';
import { useCreateReminderMutation } from '@/features/notifications/api/notificationsApi';
import { useCreateExpenseMutation } from '@/features/finance/api/financeApi';
import { useCreateEventMutation } from '@/features/calendar/api/calendarApi';

const TABS = [
  { key: 'task', label: 'Task', icon: CheckSquare },
  { key: 'note', label: 'Note', icon: StickyNote },
  { key: 'reminder', label: 'Reminder', icon: BellRing },
  { key: 'expense', label: 'Expense', icon: Wallet },
  { key: 'event', label: 'Event', icon: Calendar },
];

export function QuickAddModal({ open, onClose }) {
  const userCurrency = useSelector((state) => state.auth.user?.preferences?.currency) || 'INR';
  const [activeTab, setActiveTab] = useState('task');
  const [title, setTitle] = useState('');
  const [extra, setExtra] = useState('');
  const [feedback, setFeedback] = useState('');

  const [createTask, { isLoading: savingTask }] = useCreateTaskMutation();
  const [createNote, { isLoading: savingNote }] = useCreateNoteMutation();
  const [createReminder, { isLoading: savingReminder }] = useCreateReminderMutation();
  const [createExpense, { isLoading: savingExpense }] = useCreateExpenseMutation();
  const [createEvent, { isLoading: savingEvent }] = useCreateEventMutation();

  if (!open) return null;

  const isSaving = savingTask || savingNote || savingReminder || savingExpense || savingEvent;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setFeedback('');

    try {
      if (activeTab === 'task') {
        await createTask({ title: title.trim(), description: extra.trim() }).unwrap();
        setFeedback(`Task "${title.trim()}" added.`);
      } else if (activeTab === 'note') {
        await createNote({ title: title.trim(), content: extra.trim() }).unwrap();
        setFeedback(`Note "${title.trim()}" saved.`);
      } else if (activeTab === 'reminder') {
        const remindAt = extra ? new Date(extra).toISOString() : new Date(Date.now() + 15 * 60 * 1000).toISOString();
        await createReminder({ title: title.trim(), remindAt }).unwrap();
        setFeedback(`Reminder "${title.trim()}" scheduled.`);
      } else if (activeTab === 'expense') {
        const amountNum = Number(extra);
        if (!amountNum || amountNum <= 0) {
          setFeedback('Please enter a valid positive amount.');
          return;
        }
        await createExpense({
          type: 'expense',
          amountMinor: Math.round(amountNum * 100),
          currency: userCurrency,
          category: 'Other',
          description: title.trim(),
        }).unwrap();
        setFeedback(`Expense "${title.trim()}" recorded.`);
      } else if (activeTab === 'event') {
        const start = extra ? new Date(extra) : new Date();
        const end = new Date(start.getTime() + 60 * 60 * 1000);
        await createEvent({
          title: title.trim(),
          startAt: start.toISOString(),
          endAt: end.toISOString(),
        }).unwrap();
        setFeedback(`Event "${title.trim()}" scheduled.`);
      }
      setTitle('');
      setExtra('');
    } catch (err) {
      setFeedback(err?.data?.error?.message || 'Could not save item.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-xl border bg-card p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Universal Quick Add</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted cursor-pointer"
            aria-label="Close quick add"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setFeedback('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
            {feedback}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="qa-title">
              {activeTab === 'expense' ? 'Description / Merchant' : 'Title'}
            </Label>
            <Input
              id="qa-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Enter ${activeTab} title...`}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="qa-extra">
              {activeTab === 'reminder'
                ? 'Remind At (optional, defaults to +15m)'
                : activeTab === 'event'
                ? 'Start Time (optional, defaults to now)'
                : activeTab === 'expense'
                ? `Amount (${userCurrency})`
                : activeTab === 'note'
                ? 'Content'
                : 'Details'}
            </Label>
            <Input
              id="qa-extra"
              type={activeTab === 'reminder' || activeTab === 'event' ? 'datetime-local' : activeTab === 'expense' ? 'number' : 'text'}
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder={
                activeTab === 'expense'
                  ? 'e.g. 250'
                  : activeTab === 'note'
                  ? 'Quick note text...'
                  : 'Optional details...'
              }
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : `Add ${TABS.find((t) => t.key === activeTab)?.label}`}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
