import { useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useGetAiUsageQuery, useRunAiModeMutation } from '../api/aiApi';

const MODES = [
  { key: 'chat', label: 'AI Chat', placeholder: 'Ask anything...' },
  { key: 'email-draft', label: 'Email Writer', placeholder: 'Describe the email you need to write...' },
  { key: 'summarize', label: 'Summarizer', placeholder: 'Paste text to summarize...' },
  { key: 'grammar', label: 'Grammar Fix', placeholder: 'Paste text to proofread and polish...' },
  { key: 'notes-to-actions', label: 'Notes → Actions', placeholder: 'Paste meeting or study notes...' },
  { key: 'task-plan', label: 'Task Planner', placeholder: 'Describe a goal to break into steps...' },
];

export function AiAssistantPage() {
  const { data: usageRes, refetch } = useGetAiUsageQuery();
  const [runAi, { isLoading }] = useRunAiModeMutation();

  const [mode, setMode] = useState('chat');
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('');
  const [reply, setReply] = useState('');
  const [provider, setProvider] = useState('');
  const [error, setError] = useState('');

  const usage = usageRes?.data;
  const currentMode = MODES.find((m) => m.key === mode) || MODES[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setError('');
    try {
      const res = await runAi({ endpoint: mode, prompt, tone: tone || undefined }).unwrap();
      setReply(res.data.reply);
      setProvider(res.data.provider);
      refetch();
    } catch (err) {
      setError(err?.data?.error?.message || 'AI request failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="h-6 w-6 text-violet-500" />
            AI Assistant
          </h1>
          <p className="text-sm text-muted-foreground">
            Chat, draft emails, summarize text, fix grammar, and plan tasks
          </p>
        </div>

        {usage && (
          <Badge variant="secondary">
            {usage.requestsCount} / {usage.dailyLimit} requests today ({usage.plan})
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setMode(m.key)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === m.key
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{currentMode.label}</CardTitle>
          <CardDescription>Powered by LIFOS AI</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={currentMode.placeholder}
              className="w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Input
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                placeholder="Optional tone (e.g. Professional, Concise)"
                className="sm:w-72"
              />
              <Button type="submit" disabled={isLoading}>
                <Sparkles className="h-4 w-4" />
                {isLoading ? 'Generating...' : 'Generate'}
              </Button>
            </div>
          </form>

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {reply && (
            <div className="rounded-xl border bg-muted/30 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>AI Response</span>
                {provider && <Badge variant="outline" className="capitalize">{provider}</Badge>}
              </div>
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{reply}</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
