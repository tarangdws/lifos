import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function safeEvaluate(expr) {
  const cleaned = expr.replace(/[^0-9+\-*/().%\s]/g, '');
  if (!cleaned.trim()) return '';
  try {
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const res = fn();
    return Number.isFinite(res) ? String(res) : 'Error';
  } catch {
    return 'Error';
  }
}

const KEYS = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', '+', ')', 'C', '⌫', '='];

export function CalculatorTool() {
  const [expr, setExpr] = useState('');
  const [pctX, setPctX] = useState('15');
  const [pctY, setPctY] = useState('200');
  const [fromVal, setFromVal] = useState('100');
  const [toVal, setToVal] = useState('125');

  const handleKey = (k) => {
    if (k === 'C') setExpr('');
    else if (k === '⌫') setExpr((e) => e.slice(0, -1));
    else if (k === '=') setExpr((e) => safeEvaluate(e));
    else setExpr((e) => e + k);
  };

  const pctOf = ((Number(pctX) || 0) / 100) * (Number(pctY) || 0);
  const pctChange = Number(fromVal) ? (((Number(toVal) || 0) - Number(fromVal)) / Number(fromVal)) * 100 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Standard Calculator</CardTitle>
          <CardDescription>Quick arithmetic with keyboard or button input</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setExpr((v) => safeEvaluate(v));
              }
            }}
            placeholder="0"
            className="h-12 text-right text-lg font-mono"
          />
          <div className="grid grid-cols-4 gap-2">
            {KEYS.map((k) => (
              <Button
                key={k}
                variant={k === '=' ? 'default' : k === 'C' ? 'destructive' : 'outline'}
                onClick={() => handleKey(k)}
                className="h-10 font-mono"
              >
                {k}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Percentage Calculator</CardTitle>
          <CardDescription>Find percentages and percentage change</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2 rounded-lg border p-3.5">
            <Label>What is X% of Y?</Label>
            <div className="flex items-center gap-2">
              <Input type="number" value={pctX} onChange={(e) => setPctX(e.target.value)} className="w-24" />
              <span className="text-sm text-muted-foreground">% of</span>
              <Input type="number" value={pctY} onChange={(e) => setPctY(e.target.value)} className="w-28" />
              <span className="ml-auto font-semibold text-primary">= {pctOf.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border p-3.5">
            <Label>Percentage Change (From → To)</Label>
            <div className="flex items-center gap-2">
              <Input type="number" value={fromVal} onChange={(e) => setFromVal(e.target.value)} className="w-24" />
              <span className="text-sm text-muted-foreground">→</span>
              <Input type="number" value={toVal} onChange={(e) => setToVal(e.target.value)} className="w-24" />
              <span className={`ml-auto font-semibold ${pctChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {pctChange >= 0 ? '+' : ''}
                {pctChange.toFixed(2)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
