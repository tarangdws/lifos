import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from '@/components/shared/ThemeProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useDeleteAccountMutation,
  useUpdatePreferencesMutation,
  useUpdateProfileMutation,
} from '@/features/auth/api/authApi';

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'JPY'];

export function ProfileSettingsPage() {
  const user = useSelector((state) => state.auth.user);
  const { setTheme } = useTheme();
  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation();
  const [updatePreferences, { isLoading: savingPrefs }] = useUpdatePreferencesMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteAccountMutation();

  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.preferences?.currency || 'INR');
  const [themePref, setThemePref] = useState(user?.preferences?.theme || 'light');
  const [timezone, setTimezone] = useState(user?.preferences?.timezone || 'Asia/Kolkata');
  const [savedMsg, setSavedMsg] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    await updateProfile({ name }).unwrap();
    setSavedMsg('Profile updated.');
  };

  const handlePrefsSave = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    await updatePreferences({ currency, theme: themePref, timezone }).unwrap();
    setTheme(themePref);
    setSavedMsg('Preferences updated.');
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to permanently delete your LIFOS account?')) {
      await deleteAccount().unwrap();
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">Profile & Preferences</h1>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
          {savedMsg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Manage your personal details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={user?.email || ''} disabled />
            </div>
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workspace Preferences</CardTitle>
          <CardDescription>Default currency (updates all financial displays), theme, and timezone</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePrefsSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Display Currency</Label>
                <select
                  id="currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="theme">Theme</Label>
                <select
                  id="theme"
                  value={themePref}
                  onChange={(e) => setThemePref(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="timezone">Timezone</Label>
                <Input id="timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
              </div>
            </div>

            <Button type="submit" disabled={savingPrefs}>
              {savingPrefs ? 'Saving...' : 'Save Preferences'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Permanently deactivate your account and revoke all sessions</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Account'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
