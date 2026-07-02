import React, { useState } from 'react';
import { 
  FileText, Copy, Check, ArrowRightLeft, Trash2, HelpCircle 
} from 'lucide-react';
import { validateDna, dnaToRna } from '../utils/bioUtils';
import FastaUpload from './FastaUpload';

export default function DnaToRnaConverter() {
  const [dna, setDna] = useState('');
  const [copied, setCopied] = useState(false);

  const validation = validateDna(dna);
  const cleanDna = validation.cleaned;
  const rna = dnaToRna(cleanDna);

  const handleCopy = () => {
    navigator.clipboard.writeText(rna);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const loadExample = () => {
    setDna('ATGCGTAGCTAGCTAGCTAGCTAGCTAG');
  };

  return (
    <div id="dna-to-rna-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-emerald-500" />
          DNA to RNA Transcription Converter
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Transcribe your DNA sequence into messenger RNA (mRNA) by substituting all Thymine (T) nucleotides with Uracil (U).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* DNA Input */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              DNA Strand Sequence (5' → 3')
            </label>
            <div className="flex gap-2 text-xs">
              <button
                onClick={loadExample}
                className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
              >
                Load Example
              </button>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <button
                onClick={() => setDna('')}
                className="text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              value={dna}
              onChange={(e) => setDna(e.target.value)}
              placeholder="e.g. ATGCGTAGCTAG or drag in a FASTA file..."
              className="w-full h-44 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {cleanDna.length}
            </div>
          </div>

          {!validation.valid && dna.length > 0 && (
            <div className="p-3 bg-amber-50/80 dark:bg-amber-950/50 text-amber-900 dark:text-amber-100 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs font-medium shadow-sm">
              Notice: Sequence contains degeneracy codes or invalid characters.
            </div>
          )}

          <FastaUpload
            onSequenceLoaded={(parsed) => setDna(parsed)}
            allowedType="DNA"
          />
        </div>

        {/* RNA Output */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-750 dark:text-slate-350 uppercase tracking-wide">
              Transcribed RNA Sequence (5' → 3')
            </label>
            {rna.length > 0 && (
              <button
                onClick={handleCopy}
                className="px-2.5 py-1 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg flex items-center gap-1 transition-all shadow-sm"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy RNA'}
              </button>
            )}
          </div>

          <div className="p-4 h-44 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-sm break-all text-slate-800 dark:text-slate-200 overflow-y-auto">
            {rna || <span className="text-slate-400 text-xs italic">Waiting for DNA sequence...</span>}
          </div>

          {/* Educational Callout */}
          <div className="p-4 bg-sky-50/80 dark:bg-sky-950/50 rounded-xl space-y-2 border border-sky-200 dark:border-sky-800/60 shadow-sm">
            <h4 className="text-xs font-bold text-sky-900 dark:text-sky-200 uppercase tracking-wide flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-sky-600 dark:text-sky-450" />
              Transcription Mechanism
            </h4>
            <p className="text-[11px] text-sky-950 dark:text-sky-100 leading-relaxed font-medium">
              In cell biology, transcription is the process where RNA polymerase transcribes genomic DNA into messenger RNA (mRNA). Because RNA uses ribose sugar instead of deoxyribose, it incorporates Uracil (U) instead of Thymine (T) to form complementary base pairs with Adenine.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
