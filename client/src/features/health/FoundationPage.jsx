import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Activity,
  Bot,
  Calendar,
  CheckCircle2,
  FolderOpen,
  Layers,
  RefreshCw,
  ShieldCheck,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useGetHealthQuery } from '@/app/baseApi';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const MODULES = [
  { name: 'Productivity', desc: 'Tasks, Kanban, Notes, Habits & Goals', icon: CheckCircle2, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/10' },
  { name: 'Finance', desc: 'Expenses, Budgets, Multi-Currency & EMI', icon: Wallet, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  { name: 'Calendar', desc: 'Events, Reminders, Pomodoro & Countdown', icon: Calendar, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
  { name: 'AI Assistant', desc: 'Chat, Summaries, Email & Task Planning', icon: Bot, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500/10' },
  { name: 'File Manager', desc: 'Secure Uploads, PDF Viewer & Sharing', icon: FolderOpen, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10' },
  { name: 'Online Tools', desc: 'Calculator, QR, Units, PDF & Text Tools', icon: Wrench, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/10' },
];

export function FoundationPage() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { data, isLoading, isError, refetch, isFetching } = useGetHealthQuery();
  const health = data?.data;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight">LIFOS</span>
              <span className="ml-2 text-xs text-muted-foreground hidden sm:inline">
                Your Life. One Platform.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/tools">
              <Button variant="ghost" size="sm">Online Tools</Button>
            </Link>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Sign in</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Platform Foundation Ready
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              JavaScript-only MERN architecture with Redux Toolkit, Tailwind CSS, shadcn/ui, MongoDB Atlas, and Redis.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={refetch} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Health
          </Button>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Backend API Health
              </CardTitle>
              <CardDescription>Live status from GET /api/v1/health</CardDescription>
            </div>
            {isLoading ? (
              <Badge variant="secondary">Checking...</Badge>
            ) : isError ? (
              <Badge variant="destructive">Offline</Badge>
            ) : (
              <Badge variant="success">Connected</Badge>
            )}
          </CardHeader>
          <CardContent>
            {isError ? (
              <p className="text-sm text-destructive">
                Could not reach backend server. Ensure Express is running on port 5000.
              </p>
            ) : health ? (
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <div className="text-xs text-muted-foreground">Environment</div>
                  <div className="mt-1 text-sm font-semibold capitalize">{health.environment}</div>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <div className="text-xs text-muted-foreground">MongoDB Atlas</div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold capitalize">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    {health.dependencies?.mongodb}
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <div className="text-xs text-muted-foreground">Redis</div>
                  <div className="mt-1 text-sm font-semibold capitalize">
                    {health.dependencies?.redis}
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <div className="text-xs text-muted-foreground">API Uptime</div>
                  <div className="mt-1 text-sm font-semibold">{health.uptimeSeconds}s</div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Planned Modules
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Card key={mod.name} className="transition-shadow hover:shadow-sm">
                  <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                    <div className={`rounded-lg p-2.5 ${mod.bg}`}>
                      <Icon className={`h-5 w-5 ${mod.color}`} />
                    </div>
                    <div>
                      <CardTitle>{mod.name}</CardTitle>
                      <CardDescription className="mt-1">{mod.desc}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
