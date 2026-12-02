import { baseApi } from '@/app/baseApi';

export const filesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFiles: builder.query({
      query: (params = {}) => ({ url: '/files', params }),
      providesTags: ['File'],
    }),
    uploadFile: builder.mutation({
      query: (formData) => ({
        url: '/files/upload',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['File'],
    }),
    shareFile: builder.mutation({
      query: ({ id, expiresInHours = 24 }) => ({
        url: `/files/${id}/share`,
        method: 'POST',
        body: { expiresInHours },
      }),
    }),
    deleteFile: builder.mutation({
      query: (id) => ({ url: `/files/${id}`, method: 'DELETE' }),
      invalidatesTags: ['File'],
    }),
  }),
});

export const {
  useGetFilesQuery,
  useUploadFileMutation,
  useShareFileMutation,
  useDeleteFileMutation,
} = filesApi;
