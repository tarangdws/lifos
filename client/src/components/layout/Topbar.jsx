import { useEffect, useState } from 'react';
import { Bell, CheckCheck, CloudOff, LogOut, Menu, Plus, RefreshCw, Search, Settings } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { baseApi } from '@/app/baseApi';
import { flushOfflineOutbox, getPendingMutations } from '@/lib/sync';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLogoutMutation } from '@/features/auth/api/authApi';
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '@/features/notifications/api/notificationsApi';

export function Topbar({ onOpenMobileMenu, onOpenSearch, onOpenQuickAdd }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const refreshOutbox = async () => {
      const items = await getPendingMutations();
      setPendingCount(items.length);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('lifos:outbox-changed', refreshOutbox);
    refreshOutbox();

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('lifos:outbox-changed', refreshOutbox);
    };
  }, []);

  const { data: notifRes } = useGetNotificationsQuery(undefined, { pollingInterval: 30000 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const notifications = notifRes?.data?.notifications || [];
  const unreadCount = notifRes?.data?.unreadCount || 0;

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-card/85 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-9 w-44 items-center justify-between rounded-lg border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:w-72 cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Search LIFOS...</span>
          </span>
          <kbd className="hidden rounded border bg-background px-1.5 py-0.5 text-[10px] font-medium sm:inline">
            Ctrl K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {!isOnline && (
          <Badge variant="warning" className="gap-1">
            <CloudOff className="h-3 w-3" />
            Offline
          </Badge>
        )}
        {pendingCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const { synced } = await flushOfflineOutbox();
              if (synced > 0) dispatch(baseApi.util.invalidateTags(['Task', 'Note']));
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync ({pendingCount})
          </Button>
        )}
        <Button size="sm" onClick={onOpenQuickAdd}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Quick Add</span>
        </Button>

        <div className="relative">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {unreadCount}
              </span>
            )}
          </Button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-card p-3 shadow-lg z-30">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead()}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 space-y-1.5 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => !n.isRead && markRead(n._id)}
                      className={`w-full rounded-lg border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                        n.isRead ? 'bg-background opacity-70' : 'bg-accent/50 border-primary/20'
                      }`}
                    >
                      <div className="font-medium">{n.title}</div>
                      {n.body && <div className="mt-0.5 text-muted-foreground">{n.body}</div>}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <ThemeToggle />

        <Link to="/settings" className="hidden sm:flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs hover:bg-muted/60">
          <span className="font-medium max-w-[110px] truncate">{user?.name}</span>
          <Badge variant="secondary" className="px-1.5 py-0 text-[10px] uppercase">
            {user?.preferences?.currency || 'INR'}
          </Badge>
        </Link>

        <Link to="/settings" className="sm:hidden">
          <Button variant="outline" size="icon" aria-label="Settings">
            <Settings className="h-4 w-4" />
          </Button>
        </Link>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => logout()}
          disabled={loggingOut}
          aria-label="Logout"
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
