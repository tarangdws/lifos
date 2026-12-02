import { useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  FileText,
  ImageIcon,
  KeyRound,
  QrCode,
  Type,
} from 'lucide-react';
import { CalculatorTool } from '../components/CalculatorTool';
import { ImageCompressorTool } from '../components/ImageCompressorTool';
import { PasswordGeneratorTool } from '../components/PasswordGeneratorTool';
import { PdfUtilitiesTool } from '../components/PdfUtilitiesTool';
import { QrGeneratorTool } from '../components/QrGeneratorTool';
import { TextUtilitiesTool } from '../components/TextUtilitiesTool';
import { UnitConverterTool } from '../components/UnitConverterTool';

const TOOLS = [
  { key: 'calc', label: 'Calculator & %', icon: Calculator },
  { key: 'qr', label: 'QR Generator', icon: QrCode },
  { key: 'password', label: 'Password Gen', icon: KeyRound },
  { key: 'units', label: 'Unit Converter', icon: ArrowLeftRight },
  { key: 'text', label: 'Text Utilities', icon: Type },
  { key: 'image', label: 'Image Compressor', icon: ImageIcon },
  { key: 'pdf', label: 'PDF Merger', icon: FileText },
];

export function ToolsPage() {
  const [active, setActive] = useState('calc');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Online Tools</h1>
        <p className="text-sm text-muted-foreground">
          Fast, privacy-first everyday utilities running directly in your browser
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const isActive = active === tool.key;
          return (
            <button
              key={tool.key}
              type="button"
              onClick={() => setActive(tool.key)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tool.label}
            </button>
          );
        })}
      </div>

      <div>
        {active === 'calc' && <CalculatorTool />}
        {active === 'qr' && <QrGeneratorTool />}
        {active === 'password' && <PasswordGeneratorTool />}
        {active === 'units' && <UnitConverterTool />}
        {active === 'text' && <TextUtilitiesTool />}
        {active === 'image' && <ImageCompressorTool />}
        {active === 'pdf' && <PdfUtilitiesTool />}
      </div>
    </div>
  );
}
