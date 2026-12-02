import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { CalendarDays, CloudSun, Globe, Newspaper, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useGetExchangeRatesQuery,
  useGetHolidaysQuery,
  useGetNewsQuery,
  useGetWeatherQuery,
} from '../api/infoApi';

const WORLD_ZONES = [
  { city: 'Mumbai', tz: 'Asia/Kolkata' },
  { city: 'London', tz: 'Europe/London' },
  { city: 'New York', tz: 'America/New_York' },
  { city: 'Dubai', tz: 'Asia/Dubai' },
  { city: 'Tokyo', tz: 'Asia/Tokyo' },
];

export function InfoCenterPage() {
  const userCurrency = useSelector((state) => state.auth.user?.preferences?.currency) || 'INR';
  const [cityInput, setCityInput] = useState('Mumbai');
  const [city, setCity] = useState('Mumbai');
  const [country, setCountry] = useState('IN');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const { data: wxRes } = useGetWeatherQuery(city);
  const { data: fxRes } = useGetExchangeRatesQuery(userCurrency);
  const { data: holRes } = useGetHolidaysQuery({ country });
  const { data: newsRes } = useGetNewsQuery();

  const wx = wxRes?.data;
  const fx = fxRes?.data;
  const holidays = holRes?.data?.holidays || [];
  const articles = newsRes?.data?.articles || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Information Center</h1>
        <p className="text-sm text-muted-foreground">
          Weather, currency exchange, world clock, public holidays, and tech news
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CloudSun className="h-4 w-4 text-cyan-500" />
              Weather
            </CardTitle>
            <CardDescription>Live conditions by city</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCity(cityInput);
              }}
              className="flex gap-2"
            >
              <Input value={cityInput} onChange={(e) => setCityInput(e.target.value)} placeholder="City..." />
              <Button type="submit" size="sm">Check</Button>
            </form>

            {wx && (
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground">{wx.city}</div>
                  <div className="mt-1 text-xl font-bold">{wx.temperatureC}°C</div>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground">Humidity</div>
                  <div className="mt-1 text-xl font-bold">{wx.humidityPct}%</div>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground">Wind</div>
                  <div className="mt-1 text-xl font-bold">{wx.windKmh} km/h</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              World Clock
            </CardTitle>
            <CardDescription>Current time across major time zones</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {WORLD_ZONES.map((z) => (
              <div key={z.tz} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                <span className="font-medium">{z.city}</span>
                <span className="font-mono text-muted-foreground">
                  {now.toLocaleTimeString([], { timeZone: z.tz, hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-emerald-500" />
              Currency Exchange (Base: {fx?.base || userCurrency})
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2 text-sm">
            {fx?.rates &&
              Object.entries(fx.rates).map(([code, rate]) => (
                <div key={code} className="rounded-lg border px-3 py-2">
                  <div className="text-xs text-muted-foreground">{code}</div>
                  <div className="font-semibold">{rate}</div>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-amber-500" />
              Public Holidays
            </CardTitle>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-8 rounded-md border bg-background px-2 text-xs"
            >
              <option value="IN">India (IN)</option>
              <option value="US">United States (US)</option>
              <option value="GB">United Kingdom (GB)</option>
              <option value="AE">UAE (AE)</option>
            </select>
          </CardHeader>
          <CardContent className="max-h-60 space-y-2 overflow-y-auto pt-3">
            {holidays.length === 0 ? (
              <p className="text-sm text-muted-foreground">No holidays available.</p>
            ) : (
              holidays.map((h) => (
                <div key={`${h.date}-${h.name}`} className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs">
                  <span className="font-medium">{h.name}</span>
                  <Badge variant="secondary">{h.date}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-primary" />
            Top Tech News
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y p-0">
          {articles.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">No headlines loaded.</p>
          ) : (
            articles.map((a) => (
              <a
                key={a.id}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-muted/40"
              >
                <span className="font-medium">{a.title}</span>
                <Badge variant="outline">▲ {a.score}</Badge>
              </a>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
