import { baseApi } from '@/app/baseApi';

export const habitsGoalsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHabits: builder.query({
      query: () => '/habits',
      providesTags: ['Habit'],
    }),
    createHabit: builder.mutation({
      query: (body) => ({ url: '/habits', method: 'POST', body }),
      invalidatesTags: ['Habit'],
    }),
    checkInHabit: builder.mutation({
      query: ({ id, date }) => ({ url: `/habits/${id}/check-in`, method: 'POST', body: { date } }),
      invalidatesTags: ['Habit'],
    }),
    deleteHabit: builder.mutation({
      query: (id) => ({ url: `/habits/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Habit'],
    }),
    getGoals: builder.query({
      query: () => '/goals',
      providesTags: ['Goal'],
    }),
    createGoal: builder.mutation({
      query: (body) => ({ url: '/goals', method: 'POST', body }),
      invalidatesTags: ['Goal'],
    }),
    updateGoal: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/goals/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Goal'],
    }),
    deleteGoal: builder.mutation({
      query: (id) => ({ url: `/goals/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Goal'],
    }),
  }),
});

export const {
  useGetHabitsQuery,
  useCreateHabitMutation,
  useCheckInHabitMutation,
  useDeleteHabitMutation,
  useGetGoalsQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
} = habitsGoalsApi;
