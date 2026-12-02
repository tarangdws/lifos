import { baseApi } from '@/app/baseApi';

export const financeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceSummary: builder.query({
      query: (params = {}) => ({ url: '/finance/summary', params }),
      providesTags: ['Expense', 'Budget'],
    }),
    getExpenses: builder.query({
      query: (params = {}) => ({ url: '/finance/expenses', params }),
      providesTags: ['Expense'],
    }),
    createExpense: builder.mutation({
      query: (body) => ({ url: '/finance/expenses', method: 'POST', body }),
      invalidatesTags: ['Expense', 'Budget'],
    }),
    deleteExpense: builder.mutation({
      query: (id) => ({ url: `/finance/expenses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Expense', 'Budget'],
    }),
    upsertBudget: builder.mutation({
      query: (body) => ({ url: '/finance/budgets', method: 'PUT', body }),
      invalidatesTags: ['Budget'],
    }),
  }),
});

export const {
  useGetFinanceSummaryQuery,
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
  useUpsertBudgetMutation,
} = financeApi;
