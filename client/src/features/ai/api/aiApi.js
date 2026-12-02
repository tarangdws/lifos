import { baseApi } from '@/app/baseApi';

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAiUsage: builder.query({
      query: () => '/ai/usage',
    }),
    runAiMode: builder.mutation({
      query: ({ endpoint, prompt, tone }) => ({
        url: `/ai/${endpoint}`,
        method: 'POST',
        body: { prompt, ...(tone ? { tone } : {}) },
      }),
    }),
  }),
});

export const { useGetAiUsageQuery, useRunAiModeMutation } = aiApi;
