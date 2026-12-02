import { baseApi } from '@/app/baseApi';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyDay: builder.query({
      query: () => '/dashboard/my-day',
      providesTags: ['Task', 'Note', 'Event', 'Expense'],
    }),
    getWidgets: builder.query({
      query: () => '/dashboard/widgets',
      providesTags: ['User'],
    }),
    updateWidgets: builder.mutation({
      query: (widgets) => ({
        url: '/dashboard/widgets',
        method: 'PUT',
        body: { widgets },
      }),
      invalidatesTags: ['User'],
    }),
    globalSearch: builder.query({
      query: ({ q, types }) => ({
        url: '/search',
        params: { q, ...(types ? { types } : {}) },
      }),
    }),
  }),
});

export const {
  useGetMyDayQuery,
  useGetWidgetsQuery,
  useUpdateWidgetsMutation,
  useLazyGlobalSearchQuery,
} = dashboardApi;
