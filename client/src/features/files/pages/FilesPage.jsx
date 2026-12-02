import { useState } from 'react';
import { Download, Eye, FileText, Share2, Trash2, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useDeleteFileMutation,
  useGetFilesQuery,
  useShareFileMutation,
  useUploadFileMutation,
} from '../api/filesApi';

export function FilesPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useGetFilesQuery(search ? { q: search } : {});
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation();
  const [shareFile] = useShareFileMutation();
  const [deleteFile] = useDeleteFileMutation();

  const [folder, setFolder] = useState('General');
  const [shareMsg, setShareMsg] = useState('');
  const [previewFile, setPreviewFile] = useState(null);
  const [error, setError] = useState('');

  const files = data?.data?.files || [];
  const storage = data?.data?.storage;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    try {
      await uploadFile(formData).unwrap();
    } catch (err) {
      setError(err?.data?.error?.message || 'Upload failed');
    }
    e.target.value = '';
  };

  const handleShare = async (id) => {
    const res = await shareFile({ id, expiresInHours: 24 }).unwrap();
    const url = `${window.location.origin}${res.data.apiPath}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    setShareMsg(`24h share link copied: ${url}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">File Manager</h1>
          <p className="text-sm text-muted-foreground">Upload, preview, search, and securely share documents</p>
        </div>

        {storage && (
          <Badge variant="secondary">
            {(storage.usedBytes / (1024 * 1024)).toFixed(2)} MB /{' '}
            {(storage.limitBytes / (1024 * 1024)).toFixed(0)} MB ({storage.plan})
          </Badge>
        )}
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="flex-1"
          />
          <Input
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="Folder"
            className="sm:w-36"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload File'}
            <input type="file" onChange={handleUpload} className="hidden" disabled={uploading} />
          </label>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {shareMsg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-400 break-all">
          {shareMsg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Your Files</CardTitle>
          <CardDescription>PDFs, images, and text documents</CardDescription>
        </CardHeader>
        <CardContent className="divide-y p-0">
          {isLoading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading files...</p>
          ) : files.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No files uploaded yet.</p>
          ) : (
            files.map((f) => (
              <div key={f._id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-sky-500" />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{f.originalName}</div>
                    <div className="text-xs text-muted-foreground">
                      {f.folder} · {(f.sizeBytes / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {(f.mimeType === 'application/pdf' || f.mimeType.startsWith('image/')) && (
                    <Button variant="ghost" size="icon" onClick={() => setPreviewFile(f)} title="Preview">
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                  <a href={`/api/v1/files/${f._id}/download`}>
                    <Button variant="ghost" size="icon" title="Download">
                      <Download className="h-4 w-4" />
                    </Button>
                  </a>
                  <Button variant="ghost" size="icon" onClick={() => handleShare(f._id)} title="Share link">
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => deleteFile(f._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="w-full max-w-3xl rounded-xl border bg-card p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">{previewFile.originalName}</span>
              <Button size="sm" variant="outline" onClick={() => setPreviewFile(null)}>
                Close
              </Button>
            </div>
            {previewFile.mimeType.startsWith('image/') ? (
              <img
                src={`/api/v1/files/${previewFile._id}/download?inline=1`}
                alt={previewFile.originalName}
                className="max-h-[70vh] mx-auto rounded-lg object-contain"
              />
            ) : (
              <iframe
                src={`/api/v1/files/${previewFile._id}/download?inline=1`}
                title={previewFile.originalName}
                className="h-[70vh] w-full rounded-lg border"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
