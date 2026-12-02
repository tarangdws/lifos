import { useState } from 'react';
import { Download, ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export function ImageCompressorTool() {
  const [quality, setQuality] = useState(0.75);
  const [originalFile, setOriginalFile] = useState(null);
  const [compressedUrl, setCompressedUrl] = useState('');
  const [compressedSize, setCompressedSize] = useState(0);

  const compress = (file, q) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (!blob) return;
            setCompressedSize(blob.size);
            setCompressedUrl(URL.createObjectURL(blob));
          },
          'image/jpeg',
          q
        );
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOriginalFile(file);
    compress(file, quality);
  };

  const handleQualityChange = (val) => {
    setQuality(val);
    if (originalFile) compress(originalFile, val);
  };

  const savedPct = originalFile
    ? Math.max(0, Math.round((1 - compressedSize / originalFile.size) * 100))
    : 0;

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-rose-500" />
          Image Compressor
        </CardTitle>
        <CardDescription>Compress images locally in your browser (100% private)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input type="file" accept="image/*" onChange={handleFile} className="text-sm" />

        <div className="space-y-1.5">
          <Label>Quality: {Math.round(quality * 100)}%</Label>
          <input
            type="range"
            min={0.1}
            max={0.95}
            step={0.05}
            value={quality}
            onChange={(e) => handleQualityChange(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        {originalFile && compressedUrl && (
          <div className="space-y-3 rounded-lg border p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>Original: {(originalFile.size / 1024).toFixed(1)} KB</span>
              <span>Compressed: {(compressedSize / 1024).toFixed(1)} KB</span>
              <Badge variant="success">{savedPct}% smaller</Badge>
            </div>
            <img src={compressedUrl} alt="Compressed preview" className="max-h-56 rounded-lg object-contain mx-auto" />
            <a href={compressedUrl} download={`compressed-${originalFile.name.replace(/\.\w+$/, '')}.jpg`}>
              <Button size="sm">
                <Download className="h-4 w-4" />
                Download Compressed JPG
              </Button>
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
