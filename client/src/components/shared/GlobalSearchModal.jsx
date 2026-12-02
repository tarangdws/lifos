import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckSquare, FileText, FolderOpen, Search, StickyNote, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NAV_GROUPS } from '@/components/layout/Sidebar';
import { Input } from '@/components/ui/input';
import { useLazyGlobalSearchQuery } from '@/features/dashboard/api/dashboardApi';

export function GlobalSearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [triggerSearch, { data, isFetching }] = useLazyGlobalSearchQuery();

  const allNavItems = useMemo(
    () => NAV_GROUPS.flatMap((g) => g.items).concat([{ to: '/settings', label: 'Profile & Settings' }]),
    []
  );

  const matchedNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allNavItems.slice(0, 6);
    return allNavItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [query, allNavItems]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const timer = setTimeout(() => {
      triggerSearch({ q: trimmed });
    }, 250);
    return () => clearTimeout(timer);
  }, [query, open, triggerSearch]);

  if (!open) return null;

  const results = data?.data?.results;

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border bg-card shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b px-3.5 py-2.5">
          <Search className="mr-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, notes, events, files, or jump to a module..."
            className="border-0 shadow-none focus-visible:ring-0 px-0"
          />
          <button
            type="button"
            onClick={onClose}
            className="ml-2 rounded-md p-1 text-muted-foreground hover:bg-muted cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {matchedNav.length > 0 && (
            <div>
              <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Navigation
              </div>
              <div className="space-y-0.5">
                {matchedNav.map((item) => (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => goTo(item.to)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm hover:bg-muted text-left cursor-pointer"
                  >
                    <span className="font-medium">{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.to}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim().length >= 2 && (
            <div className="space-y-3">
              <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {isFetching ? 'Searching records...' : `Workspace Results (${data?.data?.totalCount || 0})`}
              </div>

              {results?.tasks?.map((t) => (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => goTo('/tasks')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-muted text-left cursor-pointer"
                >
                  <CheckSquare className="h-4 w-4 text-indigo-500" />
                  <span className="truncate">{t.title}</span>
                </button>
              ))}

              {results?.notes?.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => goTo('/notes')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-muted text-left cursor-pointer"
                >
                  <StickyNote className="h-4 w-4 text-indigo-500" />
                  <span className="truncate">{n.title}</span>
                </button>
              ))}

              {results?.events?.map((ev) => (
                <button
                  key={ev._id}
                  type="button"
                  onClick={() => goTo('/calendar')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-muted text-left cursor-pointer"
                >
                  <Calendar className="h-4 w-4 text-amber-500" />
                  <span className="truncate">{ev.title}</span>
                </button>
              ))}

              {results?.files?.map((f) => (
                <button
                  key={f._id}
                  type="button"
                  onClick={() => goTo('/files')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-muted text-left cursor-pointer"
                >
                  <FolderOpen className="h-4 w-4 text-sky-500" />
                  <span className="truncate">{f.originalName}</span>
                </button>
              ))}

              {!isFetching && (data?.data?.totalCount || 0) === 0 && (
                <div className="flex items-center gap-2 px-2.5 py-3 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>No matching records found yet.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
