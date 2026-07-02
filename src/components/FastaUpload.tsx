import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle, Sparkles } from 'lucide-react';

interface FastaUploadProps {
  onSequenceLoaded: (seq: string, filename?: string) => void;
  allowedType: 'DNA' | 'RNA' | 'Protein';
  placeholder?: string;
}

export default function FastaUpload({ onSequenceLoaded, allowedType, placeholder }: FastaUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processText = (text: string, filename?: string) => {
    let cleanText = text.trim();
    if (!cleanText) return;

    let header = '';
    let sequence = '';

    if (cleanText.startsWith('>')) {
      const lines = cleanText.split('\n');
      header = lines[0].substring(1).trim();
      sequence = lines.slice(1).join('');
    } else {
      sequence = cleanText;
    }

    // Strip spaces/newlines
    const pureSeq = sequence.replace(/[\s\d\r\n\t]/g, '').toUpperCase();

    if (pureSeq.length === 0) {
      setError('The file contains an empty sequence.');
      return;
    }

    setError(null);
    onSequenceLoaded(pureSeq, filename || header || undefined);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processText(text, file.name);
      };
      reader.onerror = () => {
        setError('Error reading file. Please try again.');
      };
      reader.readAsText(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processText(text, file.name);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div id="fasta-uploader" className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative group cursor-pointer border-2 border-dashed rounded-xl p-5 text-center transition-all ${
          isDragActive
            ? 'border-emerald-500 bg-emerald-500/10'
            : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".fasta,.fa,.txt,.seq"
          className="hidden"
          onChange={handleFileChange}
        />
        
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-colors">
            <Upload className="w-5 h-5" />
          </div>
          
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            <span className="text-emerald-500 font-semibold">Click to upload</span> or drag and drop FASTA
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Accepts FASTA formats (.fasta, .fa, .txt, .seq) containing {allowedType} sequence
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-2 flex items-center gap-2 p-3 text-xs rounded-lg border border-red-200 bg-red-50 text-red-700 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
