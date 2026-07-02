import React, { useState } from 'react';
import { 
  Dna, Copy, Check, Info, RefreshCw, Trash2, HelpCircle 
} from 'lucide-react';
import { validateDna, reverseSequence, complementSequence, reverseComplementSequence } from '../utils/bioUtils';
import FastaUpload from './FastaUpload';

export default function DnaUtilities() {
  const [sequence, setSequence] = useState('');
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const validation = validateDna(sequence);
  const cleanSeq = validation.cleaned;

  const reversed = reverseSequence(cleanSeq);
  const complemented = complementSequence(cleanSeq);
  const revComp = reverseComplementSequence(cleanSeq);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const loadExample = () => {
    setSequence('ATGCGTAGCTAGCTAGCTAGCTAGCTAG');
  };

  return (
    <div id="dna-utilities-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Dna className="w-5 h-5 text-emerald-500" />
          DNA Sequence Utilities
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Perform standard sequence orientation adjustments including Reversing, Complementing, and Reverse Complementing DNA strands.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Input */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Input DNA Sequence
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
                onClick={() => setSequence('')}
                className="text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              value={sequence}
              onChange={(e) => setSequence(e.target.value)}
              placeholder="e.g. ATGCGTAGCTAGCTAG or drag in a FASTA file..."
              className="w-full h-44 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {cleanSeq.length}
            </div>
          </div>

          {!validation.valid && sequence.length > 0 && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-xl text-xs">
              Sequence contains invalid characters. Non-DNA letters will be excluded from operations.
            </div>
          )}

          <FastaUpload
            onSequenceLoaded={(parsed) => setSequence(parsed)}
            allowedType="DNA"
          />
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-6 space-y-4">
          
          {/* Reverse Sequence */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  1. Reverse Sequence
                </span>
                <div className="group relative">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-52 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-10 leading-normal">
                    Simply reverses the order of bases from end to start without editing base identities.
                  </div>
                </div>
              </div>

              {cleanSeq.length > 0 && (
                <button
                  onClick={() => handleCopy(reversed, 'rev')}
                  className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all text-[11px] font-semibold flex items-center gap-1"
                >
                  {copiedType === 'rev' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedType === 'rev' ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-lg font-mono text-sm break-all text-slate-800 dark:text-slate-200 min-h-[44px]">
              {reversed || <span className="text-slate-400 text-xs italic">Waiting for input sequence...</span>}
            </div>
          </div>

          {/* Complement Sequence */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  2. Complement Sequence
                </span>
                <div className="group relative">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-52 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-10 leading-normal">
                    Exchanges nucleotides for their complementary pairs: A ↔ T, G ↔ C. Orientation is still anti-parallel but not reversed.
                  </div>
                </div>
              </div>

              {cleanSeq.length > 0 && (
                <button
                  onClick={() => handleCopy(complemented, 'comp')}
                  className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all text-[11px] font-semibold flex items-center gap-1"
                >
                  {copiedType === 'comp' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedType === 'comp' ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-lg font-mono text-sm break-all text-slate-800 dark:text-slate-200 min-h-[44px]">
              {complemented || <span className="text-slate-400 text-xs italic">Waiting for input sequence...</span>}
            </div>
          </div>

          {/* Reverse Complement Sequence */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 ring-1 ring-indigo-500/10">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                  3. Reverse Complement
                </span>
                <div className="group relative">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-10 leading-normal">
                    First complements the nucleotides and then reverses the sequence, producing the opposite DNA strand in correct 5' to 3' orientation.
                  </div>
                </div>
              </div>

              {cleanSeq.length > 0 && (
                <button
                  onClick={() => handleCopy(revComp, 'revcomp')}
                  className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all text-[11px] font-semibold flex items-center gap-1"
                >
                  {copiedType === 'revcomp' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedType === 'revcomp' ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 dark:bg-indigo-950/20 dark:border-indigo-900/30 rounded-lg font-mono text-sm break-all text-indigo-700 dark:text-indigo-200 font-bold min-h-[44px]">
              {revComp || <span className="text-slate-400 text-xs italic">Waiting for input sequence...</span>}
            </div>
          </div>

          <div className="p-3.5 bg-indigo-50/80 dark:bg-indigo-950/60 rounded-xl text-xs text-indigo-950 dark:text-indigo-100 leading-relaxed border border-indigo-200 dark:border-indigo-800/80 shadow-sm">
            <span className="font-bold text-indigo-900 dark:text-white">PCR Primer Note:</span> Reverse complementation is the standard way to design a <span className="italic">reverse primer</span>. Primers must bind the antisense strand in 3' to 5' physical direction, but are synthetically expressed in standard 5' to 3' format.
          </div>
        </div>

      </div>
    </div>
  );
}
