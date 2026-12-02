import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function TextUtilitiesTool() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0;

  const transform = (fn) => {
    setError('');
    try {
      setText((prev) => fn(prev));
    } catch (err) {
      setError(err.message || 'Invalid input');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Text Utilities</CardTitle>
            <CardDescription>Case converter, JSON formatter, Base64, and counters</CardDescription>
          </div>
          <div className="flex gap-1.5">
            <Badge variant="secondary">{words} words</Badge>
            <Badge variant="secondary">{chars} chars</Badge>
            <Badge variant="secondary">{lines} lines</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type text / JSON here..."
          className="w-full rounded-lg border border-input bg-background p-3 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        {error && <p className="text-xs text-destructive">{error}</p>}

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => transform((s) => s.toUpperCase())}>UPPERCASE</Button>
          <Button size="sm" variant="outline" onClick={() => transform((s) => s.toLowerCase())}>lowercase</Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => transform((s) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()))}
          >
            Title Case
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => transform((s) => JSON.stringify(JSON.parse(s), null, 2))}
          >
            Format JSON
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => transform((s) => btoa(unescape(encodeURIComponent(s))))}
          >
            Base64 Encode
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => transform((s) => decodeURIComponent(escape(atob(s))))}
          >
            Base64 Decode
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setText('')}>Clear</Button>
        </div>
      </CardContent>
    </Card>
  );
}
