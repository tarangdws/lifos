import { redis } from '../../config/redis.js';
import { getExchangeRates as fetchUsdRates } from '../../utils/currency.js';

async function getCached(key, ttlSeconds, fetcher) {
  try {
    if (redis.status === 'ready') {
      const hit = await redis.get(key);
      if (hit) return JSON.parse(hit);
    }
    const fresh = await fetcher();
    if (redis.status === 'ready' && fresh) {
      await redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds);
    }
    return fresh;
  } catch {
    return null;
  }
}

export const infoService = {
  async getWeather(city = 'Mumbai') {
    const cleanCity = city.trim() || 'Mumbai';
    const data = await getCached(`lifos:weather:${cleanCity.toLowerCase()}`, 1800, async () => {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (!geoRes.ok) throw new Error('Geo lookup failed');
      const geo = await geoRes.json();
      const place = geo?.results?.[0];
      if (!place) throw new Error('City not found');

      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (!wxRes.ok) throw new Error('Weather lookup failed');
      const wx = await wxRes.json();
      return {
        city: place.name,
        country: place.country,
        temperatureC: wx.current?.temperature_2m ?? null,
        humidityPct: wx.current?.relative_humidity_2m ?? null,
        windKmh: wx.current?.wind_speed_10m ?? null,
      };
    });

    return (
      data || {
        city: cleanCity,
        country: '',
        temperatureC: 28,
        humidityPct: 60,
        windKmh: 12,
        fallback: true,
      }
    );
  },

  async getRates(base = 'INR') {
    const baseCode = base.toUpperCase();
    const usdRates = await fetchUsdRates();
    const baseRate = usdRates[baseCode] || 1;
    const targets = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'JPY'];
    const rates = {};
    for (const code of targets) {
      rates[code] = Number(((usdRates[code] || 1) / baseRate).toFixed(4));
    }
    return { base: baseCode, rates };
  },

  async getHolidays(country = 'IN', year = new Date().getFullYear()) {
    const cc = country.toUpperCase();
    const data = await getCached(`lifos:holidays:${cc}:${year}`, 86400, async () => {
      const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${cc}`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) throw new Error('Holidays API failed');
      const list = await res.json();
      return list.slice(0, 15).map((h) => ({
        date: h.date,
        name: h.localName || h.name,
        global: h.global,
      }));
    });

    return { country: cc, year: Number(year), holidays: data || [] };
  },

  async getNews() {
    const data = await getCached('lifos:news:top', 1800, async () => {
      const idsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', {
        signal: AbortSignal.timeout(4000),
      });
      if (!idsRes.ok) throw new Error('HN fetch failed');
      const ids = (await idsRes.json()).slice(0, 8);
      const stories = await Promise.all(
        ids.map(async (id) => {
          const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
            signal: AbortSignal.timeout(3000),
          });
          return r.json();
        })
      );
      return stories
        .filter((s) => s && s.title)
        .map((s) => ({
          id: s.id,
          title: s.title,
          url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
          score: s.score,
        }));
    });

    return { articles: data || [] };
  },
};
