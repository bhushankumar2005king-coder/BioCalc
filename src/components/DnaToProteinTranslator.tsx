import React, { useState } from 'react';
import { 
  FileCheck, Copy, Check, Info, Trash2, HelpCircle 
} from 'lucide-react';
import { validateDna, translateDna, CODON_TABLE } from '../utils/bioUtils';
import FastaUpload from './FastaUpload';
import { getAminoAcidProperty } from './OrfFinder';

export default function DnaToProteinTranslator() {
  const [dna, setDna] = useState('');
  const [frame, setFrame] = useState<number>(1);
  const [copied, setCopied] = useState(false);
  const [selectedCodonIdx, setSelectedCodonIdx] = useState<number | null>(null);

  const validation = validateDna(dna);
  const cleanDna = validation.cleaned;

  const translation = translateDna(cleanDna, frame);
  const proteinSeq = translation.protein;
  const elements = translation.elements;

  const handleCopy = () => {
    navigator.clipboard.writeText(proteinSeq);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const loadExample = () => {
    setDna('ATGCGTAGCTAGCTAGCTAGCTAGCTAG');
    setSelectedCodonIdx(null);
  };

  return (
    <div id="dna-to-protein-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-emerald-500" />
          DNA to Protein Translator (Translation)
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Translate nucleotide sequences into polypeptide amino acid chains across any of the three forward reading frames.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* DNA Input */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              DNA Sequence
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
                onClick={() => { setDna(''); setSelectedCodonIdx(null); }}
                className="text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              value={dna}
              onChange={(e) => { setDna(e.target.value); setSelectedCodonIdx(null); }}
              placeholder="e.g. ATGCGTAGCTAGCTAG or drag in a FASTA file..."
              className="w-full h-40 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {cleanDna.length} bp
            </div>
          </div>

          {/* Reading Frame Choice */}
          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Reading Frame
            </span>
            <div className="flex gap-2">
              {[1, 2, 3].map((f) => (
                <button
                  key={f}
                  onClick={() => { setFrame(f); setSelectedCodonIdx(null); }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                    frame === f
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-350 dark:hover:border-slate-700'
                  }`}
                >
                  Frame {f} (Offset +{f - 1} bp)
                </button>
              ))}
            </div>
          </div>

          <FastaUpload
            onSequenceLoaded={(parsed) => { setDna(parsed); setSelectedCodonIdx(null); }}
            allowedType="DNA"
          />
        </div>

        {/* Translation Output */}
        <div className="lg:col-span-6 space-y-4">
          
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-750 dark:text-slate-350 uppercase tracking-wide">
                Translated Protein
              </label>
              {proteinSeq.length > 0 && (
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded font-semibold">
                  Length: {proteinSeq.length} AA
                </span>
              )}
            </div>

            {proteinSeq.length > 0 && (
              <button
                onClick={handleCopy}
                className="px-2.5 py-1 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg flex items-center gap-1 transition-all shadow-sm"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Protein'}
              </button>
            )}
          </div>

          {/* Pure sequence representation */}
          <div className="p-4 h-32 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-sm break-all text-slate-800 dark:text-slate-200 overflow-y-auto">
            {proteinSeq || <span className="text-slate-400 text-xs italic">Waiting for DNA sequence...</span>}
          </div>

          {/* Interactive Visual Codon Block Display */}
          {elements.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  Codon Alignment Visualizer
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic">
                  Click codon to see full properties
                </span>
              </div>
              
              <div className="flex flex-wrap gap-1.5 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl h-44 overflow-y-auto">
                {elements.map((el, idx) => {
                  const prop = getAminoAcidProperty(el.aa, el.isStart, el.isStop);
                  const isSelected = selectedCodonIdx === idx;
                  const ringClass = isSelected 
                    ? 'ring-4 ring-indigo-500 dark:ring-indigo-400 scale-105 shadow-md border-indigo-600 dark:border-indigo-400 z-10' 
                    : 'hover:scale-105 hover:shadow-sm active:scale-95 cursor-pointer';

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedCodonIdx(selectedCodonIdx === idx ? null : idx)}
                      className={`flex flex-col items-center p-1.5 min-w-[42px] rounded border text-center text-xs transition-all ${prop.colorClass} ${ringClass}`}
                      title={`${el.codon} → ${el.aa} (${prop.category})`}
                    >
                      <span className="text-[10px] font-semibold opacity-85">{el.codon}</span>
                      <span className="text-sm font-bold">{el.aa}</span>
                    </div>
                  );
                })}
              </div>

              {/* Chemical properties legend panel */}
              <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/85 dark:border-slate-800/80 space-y-2 text-[11px]">
                <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Amino Acid Chemical Groupings
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div className="flex items-center gap-1.5 p-1 rounded hover:bg-white dark:hover:bg-slate-950/40">
                    <span className="inline-block w-4 h-4 rounded-full bg-emerald-500 border border-emerald-600 text-center text-[8px] text-white font-extrabold flex items-center justify-center">M</span>
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Start Codon</span>
                      <span className="text-[9px] text-slate-400 leading-none">Methionine (ATG)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded hover:bg-white dark:hover:bg-slate-950/40">
                    <span className="inline-block w-4 h-4 rounded-full bg-rose-500 border border-rose-600 text-center text-[8px] text-white font-extrabold flex items-center justify-center">*</span>
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Stop Codon</span>
                      <span className="text-[9px] text-slate-400 leading-none">Stop codon (*)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded hover:bg-white dark:hover:bg-slate-950/40">
                    <span className="inline-block w-4 h-4 rounded-full bg-amber-100 border border-amber-300 dark:bg-amber-950/40 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-center text-[8px] font-bold flex items-center justify-center">A</span>
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Nonpolar</span>
                      <span className="text-[9px] text-slate-450 leading-none">A, V, L, I, P, F, W, M, G</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded hover:bg-white dark:hover:bg-slate-950/40">
                    <span className="inline-block w-4 h-4 rounded-full bg-cyan-100 border border-cyan-300 dark:bg-cyan-950/40 dark:border-cyan-800 text-cyan-900 dark:text-cyan-200 text-center text-[8px] font-bold flex items-center justify-center">S</span>
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Polar Uncharged</span>
                      <span className="text-[9px] text-slate-450 leading-none">S, T, C, Y, N, Q</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded hover:bg-white dark:hover:bg-slate-950/40">
                    <span className="inline-block w-4 h-4 rounded-full bg-purple-100 border border-purple-300 dark:bg-purple-950/40 dark:border-purple-800 text-purple-900 dark:text-purple-200 text-center text-[8px] font-bold flex items-center justify-center">K</span>
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Basic (+)</span>
                      <span className="text-[9px] text-slate-450 leading-none">Lys (K), Arg (R), His (H)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded hover:bg-white dark:hover:bg-slate-950/40">
                    <span className="inline-block w-4 h-4 rounded-full bg-pink-100 border border-pink-300 dark:bg-pink-950/40 dark:border-pink-800 text-pink-900 dark:text-pink-200 text-center text-[8px] font-bold flex items-center justify-center">D</span>
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Acidic (-)</span>
                      <span className="text-[9px] text-slate-450 leading-none">Asp (D), Glu (E)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Selected Codon details */}
              {selectedCodonIdx !== null && elements[selectedCodonIdx] && (() => {
                const el = elements[selectedCodonIdx];
                const codonInfo = CODON_TABLE[el.codon.toUpperCase()] || { name: 'Unknown Amino Acid', three: 'N/A' };
                const baseStart = (frame - 1) + selectedCodonIdx * 3 + 1;
                const baseEnd = (frame - 1) + selectedCodonIdx * 3 + 3;
                const prop = getAminoAcidProperty(el.aa, el.isStart, el.isStop);

                return (
                  <div className="p-3.5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/30 dark:border-indigo-900/20 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide flex items-center gap-1">
                        <Info className="w-3.5 h-3.5" /> Codon #{selectedCodonIdx + 1} details
                      </span>
                      <button
                        onClick={() => setSelectedCodonIdx(null)}
                        className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 uppercase tracking-wider"
                      >
                        Dismiss
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100/20 dark:border-indigo-900/10">
                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Codon</span>
                        <span className="text-xs font-extrabold text-slate-800 dark:text-white font-mono">{el.codon}</span>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100/20 dark:border-indigo-900/10">
                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">1-Letter</span>
                        <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">{el.aa}</span>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100/20 dark:border-indigo-900/10">
                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">3-Letter</span>
                        <span className="text-xs font-extrabold text-slate-800 dark:text-white font-mono">{codonInfo.three}</span>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100/20 dark:border-indigo-900/10">
                        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Chemical Class</span>
                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate" title={prop.category}>
                          {prop.category}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-2 px-3 rounded-lg border border-indigo-100/20 dark:border-indigo-900/10 flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-400 uppercase text-[8px] tracking-wider">Full AA Name</span>
                        <span className="font-bold text-indigo-650 dark:text-indigo-350">{codonInfo.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                        {prop.description}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
