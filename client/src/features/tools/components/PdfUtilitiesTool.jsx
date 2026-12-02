import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function PdfUtilitiesTool() {
  const [files, setFiles] = useState([]);
  const [mergedUrl, setMergedUrl] = useState('');
  const [status, setStatus] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFiles = (e) => {
    setFiles(Array.from(e.target.files || []));
    setMergedUrl('');
    setStatus('');
  };

  const mergePdfs = async () => {
    if (files.length < 2) {
      setStatus('Select at least 2 PDF files to merge.');
      return;
    }
    setProcessing(true);
    setStatus('');
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      setMergedUrl(URL.createObjectURL(blob));
      setStatus(`Merged ${files.length} PDFs (${merged.getPageCount()} pages).`);
    } catch {
      setStatus('Could not merge selected PDFs. Ensure they are valid and unencrypted.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-rose-500" />
          PDF Merger
        </CardTitle>
        <CardDescription>Combine multiple PDFs client-side without uploading</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input type="file" accept="application/pdf" multiple onChange={handleFiles} className="text-sm" />

        {files.length > 0 && (
          <ul className="space-y-1 text-xs text-muted-foreground">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`}>{idx + 1}. {f.name} ({(f.size / 1024).toFixed(1)} KB)</li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={mergePdfs} disabled={processing || files.length < 2}>
            {processing ? 'Merging...' : 'Merge PDFs'}
          </Button>
          {mergedUrl && (
            <a href={mergedUrl} download="lifos-merged.pdf">
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4" />
                Download Merged PDF
              </Button>
            </a>
          )}
        </div>

        {status && <p className="text-xs text-muted-foreground">{status}</p>}
      </CardContent>
    </Card>
  );
}
