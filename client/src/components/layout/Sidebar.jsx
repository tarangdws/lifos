import {
  Bot,
  Calendar,
  CheckSquare,
  FolderOpen,
  Globe,
  Home,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  StickyNote,
  Target,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'My Day', icon: Home, accent: 'text-indigo-600 dark:text-indigo-400' },
    ],
  },
  {
    label: 'Productivity',
    items: [
      { to: '/tasks', label: 'Tasks', icon: CheckSquare, accent: 'text-indigo-600 dark:text-indigo-400', phase: 4 },
      { to: '/notes', label: 'Notes', icon: StickyNote, accent: 'text-indigo-600 dark:text-indigo-400', phase: 4 },
      { to: '/habits', label: 'Habits & Goals', icon: Target, accent: 'text-indigo-600 dark:text-indigo-400', phase: 4 },
    ],
  },
  {
    label: 'Life & Money',
    items: [
      { to: '/calendar', label: 'Calendar', icon: Calendar, accent: 'text-amber-600 dark:text-amber-400', phase: 5 },
      { to: '/finance', label: 'Finance', icon: Wallet, accent: 'text-emerald-600 dark:text-emerald-400', phase: 5 },
    ],
  },
  {
    label: 'Utilities & AI',
    items: [
      { to: '/tools', label: 'Online Tools', icon: Wrench, accent: 'text-rose-600 dark:text-rose-400', phase: 6 },
      { to: '/ai', label: 'AI Assistant', icon: Bot, accent: 'text-violet-600 dark:text-violet-400', phase: 8 },
      { to: '/files', label: 'Files', icon: FolderOpen, accent: 'text-sky-600 dark:text-sky-400', phase: 8 },
      { to: '/info', label: 'Info Center', icon: Globe, accent: 'text-cyan-600 dark:text-cyan-400', phase: 8 },
    ],
  },
];

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const content = (
    <div className="flex h-full flex-col bg-card border-r">
      <div className="flex h-14 items-center justify-between border-b px-3.5">
        <NavLink to="/dashboard" className="flex items-center gap-2.5 overflow-hidden" onClick={onCloseMobile}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Layers className="h-4 w-4" />
          </div>
          {!collapsed && <span className="text-base font-bold tracking-tight">LIFOS</span>}
        </NavLink>

        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex h-8 w-8"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-8 w-8"
          onClick={onCloseMobile}
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                        collapsed && 'justify-center px-2'
                      )
                    }
                  >
                    <Icon className={cn('h-4 w-4 shrink-0', item.accent)} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t p-2.5">
        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
              collapsed && 'justify-center px-2'
            )
          }
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        <div className={cn('fixed inset-y-0 left-0 z-20', collapsed ? 'w-16' : 'w-60')}>
          {content}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-50 w-64 max-w-[80vw]">{content}</div>
        </div>
      )}
    </>
  );
}
