import { baseApi } from '@/app/baseApi';

export const infoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWeather: builder.query({
      query: (city = 'Mumbai') => ({ url: '/info/weather', params: { city } }),
    }),
    getExchangeRates: builder.query({
      query: (base = 'INR') => ({ url: '/info/exchange-rates', params: { base } }),
    }),
    getHolidays: builder.query({
      query: ({ country = 'IN', year = new Date().getFullYear() } = {}) => ({
        url: '/info/holidays',
        params: { country, year },
      }),
    }),
    getNews: builder.query({
      query: () => '/info/news',
    }),
  }),
});

export const {
  useGetWeatherQuery,
  useGetExchangeRatesQuery,
  useGetHolidaysQuery,
  useGetNewsQuery,
} = infoApi;
