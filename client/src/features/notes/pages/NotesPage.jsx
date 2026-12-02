import { useState } from 'react';
import { Pin, Plus, Trash2 } from 'lucide-react';
import { queueOfflineMutation } from '@/lib/sync';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useCreateNoteMutation,
  useDeleteNoteMutation,
  useGetNotesQuery,
  useUpdateNoteMutation,
} from '../api/notesApi';

export function NotesPage() {
  const { data, isLoading } = useGetNotesQuery();
  const [createNote, { isLoading: creating }] = useCreateNoteMutation();
  const [updateNote] = useUpdateNoteMutation();
  const [deleteNote] = useDeleteNoteMutation();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [folder, setFolder] = useState('General');
  const [offlineMsg, setOfflineMsg] = useState('');

  const notes = data?.data?.notes || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setOfflineMsg('');

    const payload = { title: title.trim(), content, folder };
    if (!navigator.onLine) {
      await queueOfflineMutation({ entity: 'note', action: 'create', payload });
      setTitle('');
      setContent('');
      setOfflineMsg('Note saved offline — will sync automatically when back online.');
      return;
    }

    await createNote(payload).unwrap();
    setTitle('');
    setContent('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notes</h1>
        <p className="text-sm text-muted-foreground">Capture ideas, meeting notes, and quick thoughts</p>
      </div>

      <Card>
        <CardContent className="pt-5">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="flex-1"
              />
              <Input
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="Folder"
                className="sm:w-40"
              />
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder="Write your note..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" disabled={creating}>
              <Plus className="h-4 w-4" />
              Save Note
            </Button>
          </form>
          {offlineMsg && (
            <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              {offlineMsg}
            </div>
          )}
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading notes...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <Card key={note._id} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{note.title}</CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateNote({ id: note._id, isPinned: !note.isPinned })}
                      title={note.isPinned ? 'Unpin' : 'Pin'}
                    >
                      <Pin className={`h-3.5 w-3.5 ${note.isPinned ? 'text-primary fill-primary' : ''}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteNote(note._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <Badge variant="secondary" className="w-fit">{note.folder || 'General'}</Badge>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground line-clamp-5">
                  {note.content || 'Empty note'}
                </p>
              </CardContent>
            </Card>
          ))}
          {notes.length === 0 && (
            <p className="text-sm text-muted-foreground">No notes yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
