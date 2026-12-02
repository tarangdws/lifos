import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const CATEGORIES = {
  length: {
    label: 'Length',
    units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  },
  weight: {
    label: 'Weight',
    units: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.0283495 },
  },
  data: {
    label: 'Data Storage',
    units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
  },
  speed: {
    label: 'Speed',
    units: { 'm/s': 1, 'km/h': 0.277778, mph: 0.44704, knot: 0.514444 },
  },
  temperature: {
    label: 'Temperature',
    units: { C: 'C', F: 'F', K: 'K' },
  },
};

export function UnitConverterTool() {
  const [category, setCategory] = useState('length');
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('m');

  const unitKeys = Object.keys(CATEGORIES[category].units);

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    const keys = Object.keys(CATEGORIES[nextCat].units);
    setFromUnit(keys[0]);
    setToUnit(keys[1] || keys[0]);
  };

  const result = useMemo(() => {
    const num = Number(value);
    if (Number.isNaN(num)) return '';

    if (category === 'temperature') {
      let celsius = num;
      if (fromUnit === 'F') celsius = ((num - 32) * 5) / 9;
      if (fromUnit === 'K') celsius = num - 273.15;

      if (toUnit === 'C') return celsius.toFixed(2);
      if (toUnit === 'F') return ((celsius * 9) / 5 + 32).toFixed(2);
      return (celsius + 273.15).toFixed(2);
    }

    const factors = CATEGORIES[category].units;
    const base = num * (factors[fromUnit] || 1);
    const converted = base / (factors[toUnit] || 1);
    return Number(converted.toFixed(6)).toString();
  }, [category, value, fromUnit, toUnit]);

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Unit Converter</CardTitle>
        <CardDescription>Convert length, weight, temperature, data, and speed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(CATEGORIES).map(([key, cat]) => (
            <button
              key={key}
              type="button"
              onClick={() => handleCategoryChange(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                category === key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>From</Label>
            <div className="flex gap-2">
              <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} />
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="h-9 rounded-lg border bg-background px-2.5 text-sm"
              >
                {unitKeys.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>To</Label>
            <div className="flex gap-2">
              <Input value={result} readOnly className="bg-muted/40 font-semibold" />
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="h-9 rounded-lg border bg-background px-2.5 text-sm"
              >
                {unitKeys.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
