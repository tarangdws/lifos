import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function QrGeneratorTool() {
  const [text, setText] = useState('https://lifos.app');
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!text.trim()) {
      setDataUrl('');
      return;
    }
    QRCode.toDataURL(text, { width: 240, margin: 2 })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, [text]);

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>QR Code Generator</CardTitle>
        <CardDescription>Generate and download QR codes for URLs or text</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="qr-input">URL or Text</Label>
          <Input
            id="qr-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter URL or text..."
          />
        </div>

        {dataUrl && (
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-white p-4">
            <img src={dataUrl} alt="Generated QR code" className="h-48 w-48" />
            <a href={dataUrl} download="lifos-qr.png">
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4" />
                Download PNG
              </Button>
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
