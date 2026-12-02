import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    let pool = '';
    if (useUpper) pool += SETS.upper;
    if (useLower) pool += SETS.lower;
    if (useDigits) pool += SETS.digits;
    if (useSymbols) pool += SETS.symbols;
    if (!pool) pool = SETS.lower + SETS.digits;

    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < length; i += 1) {
      out += pool[arr[i] % pool.length];
    }
    setPassword(out);
    setCopied(false);
  }, [length, useUpper, useLower, useDigits, useSymbols]);

  useEffect(() => {
    generate();
  }, [generate]);

  const copy = async () => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const strength = length >= 16 && useSymbols ? 'Strong' : length >= 12 ? 'Good' : 'Fair';

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Password Generator</CardTitle>
            <CardDescription>Cryptographically secure random passwords</CardDescription>
          </div>
          <Badge variant={strength === 'Strong' ? 'success' : 'secondary'}>{strength}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 font-mono text-sm break-all">
          <span className="flex-1">{password}</span>
          <Button size="icon" variant="ghost" onClick={copy} title="Copy password">
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={generate} title="Regenerate">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <Label>Length: {length}</Label>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          {[
            ['Uppercase (A-Z)', useUpper, setUseUpper],
            ['Lowercase (a-z)', useLower, setUseLower],
            ['Numbers (0-9)', useDigits, setUseDigits],
            ['Symbols (!@#$)', useSymbols, setUseSymbols],
          ].map(([label, val, setter]) => (
            <label key={label} className="flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer">
              <input type="checkbox" checked={val} onChange={(e) => setter(e.target.checked)} className="accent-primary" />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
