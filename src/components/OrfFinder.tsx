import React, { useState } from 'react';
import { 
  Compass, Search, Copy, Check, Info, Trash2, ArrowUpDown 
} from 'lucide-react';
import { validateDna, findOrfs, CODON_TABLE } from '../utils/bioUtils';
import FastaUpload from './FastaUpload';

export const getAminoAcidProperty = (aa: string, isStart: boolean, isStop: boolean) => {
  if (isStop || aa === '*') {
    return {
      category: 'Stop Codon',
      colorClass: 'bg-rose-500 border-rose-600 text-white font-extrabold shadow-sm hover:bg-rose-600',
      description: 'Terminates translation (*)'
    };
  }
  if (isStart) {
    return {
      category: 'Start Codon',
      colorClass: 'bg-emerald-500 border-emerald-600 text-white font-extrabold shadow-sm hover:bg-emerald-650',
      description: 'Initiates translation (Methionine / M)'
    };
  }

  // Hydrophobic/Nonpolar: Ala (A), Val (V), Leu (L), Ile (I), Pro (P), Phe (F), Trp (W), Met (M), Gly (G)
  if (['A', 'V', 'L', 'I', 'P', 'F', 'W', 'M', 'G'].includes(aa)) {
    return {
      category: 'Nonpolar / Hydrophobic',
      colorClass: 'bg-amber-100 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900/50',
      description: 'Water-insoluble, hydrophobic side chains'
    };
  }
  // Polar Uncharged: Ser (S), Thr (T), Cys (C), Tyr (Y), Asn (N), Gln (Q)
  if (['S', 'T', 'C', 'Y', 'N', 'Q'].includes(aa)) {
    return {
      category: 'Polar Uncharged',
      colorClass: 'bg-cyan-100 dark:bg-cyan-950/40 border-cyan-300 dark:border-cyan-800 text-cyan-900 dark:text-cyan-200 hover:bg-cyan-200 dark:hover:bg-cyan-900/50',
      description: 'Water-soluble, neutral polar side chains'
    };
  }
  // Positively Charged / Basic: Lys (K), Arg (R), His (H)
  if (['K', 'R', 'H'].includes(aa)) {
    return {
      category: 'Positively Charged / Basic',
      colorClass: 'bg-purple-100 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800 text-purple-900 dark:text-purple-200 hover:bg-purple-200 dark:hover:bg-purple-900/50',
      description: 'Hydrophilic, basic side chains with positive charge'
    };
  }
  // Negatively Charged / Acidic: Asp (D), Glu (E)
  if (['D', 'E'].includes(aa)) {
    return {
      category: 'Negatively Charged / Acidic',
      colorClass: 'bg-pink-100 dark:bg-pink-950/40 border-pink-300 dark:border-pink-800 text-pink-900 dark:text-pink-200 hover:bg-pink-200 dark:hover:bg-pink-900/50',
      description: 'Hydrophilic, acidic side chains with negative charge'
    };
  }

  return {
    category: 'Other / Unknown',
    colorClass: 'bg-slate-150 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700',
    description: 'Special or unknown properties'
  };
};

export default function OrfFinder() {
  const [sequence, setSequence] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [selectedOrfIdx, setSelectedOrfIdx] = useState<number | null>(null);
  const [selectedCodonIdx, setSelectedCodonIdx] = useState<number | null>(null);

  const validation = validateDna(sequence);
  const cleanDna = validation.cleaned;

  const orfs = findOrfs(cleanDna, 30); // 30 bp minimum ORF length

  const handleCopy = (text: string, idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const handleSelectOrf = (idx: number) => {
    setSelectedOrfIdx(idx);
    setSelectedCodonIdx(null);
  };

  const loadExample = () => {
    // A sequence with a clear, long ORF (69 bp, 23 AA) to demonstrate start/stop codon highlighting and peptide chain visualization
    setSequence('AGCTATGGCACTAGTCATGAAAGCTGTATGTGAAACTAAAGGTTACTTCGGTTGGTGGGAAGAAGCAGACTAACAGT');
    setSelectedOrfIdx(0);
    setSelectedCodonIdx(null);
  };

  const activeOrfIdx = (selectedOrfIdx !== null && selectedOrfIdx < orfs.length) 
    ? selectedOrfIdx 
    : null;

  // Helper to split ORF sequence into codon details
  const getOrfCodons = (orfSeq: string) => {
    const codons: { codon: string; aa: string; name: string; three: string; isStart: boolean; isStop: boolean }[] = [];
    for (let i = 0; i < orfSeq.length; i += 3) {
      const codon = orfSeq.substring(i, i + 3).toUpperCase();
      if (codon.length === 3) {
        const info = CODON_TABLE[codon] || { aa: 'X', name: 'Unknown', three: 'Unk' };
        const isStart = codon === 'ATG';
        const isStop = info.aa === '*';
        codons.push({
          codon,
          aa: info.aa,
          name: info.name,
          three: info.three,
          isStart,
          isStop
        });
      }
    }
    return codons;
  };

  return (
    <div id="orf-finder-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-emerald-500" />
          Open Reading Frame (ORF) Finder
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Scan nucleotide sequences to discover potential protein-coding sequences by finding standard start (ATG) and stop (TAA, TAG, TGA) codons.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input Parameters */}
        <div className="lg:col-span-5 space-y-4">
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
                onClick={() => { setSequence(''); setSelectedOrfIdx(null); setSelectedCodonIdx(null); }}
                className="text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              value={sequence}
              onChange={(e) => { setSequence(e.target.value); setSelectedOrfIdx(null); setSelectedCodonIdx(null); }}
              placeholder="e.g. paste your DNA sequence or drag in a FASTA file..."
              className="w-full h-44 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {cleanDna.length} bp
            </div>
          </div>

          <FastaUpload
            onSequenceLoaded={(parsed) => { setSequence(parsed); setSelectedOrfIdx(null); setSelectedCodonIdx(null); }}
            allowedType="DNA"
          />

          <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="font-bold text-slate-750 dark:text-slate-300 uppercase tracking-wide flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-emerald-500" /> ORF Rules Used:
            </div>
            <ul className="list-disc list-inside space-y-1">
              <li>Searches forward strands (Frames 1, 2, and 3).</li>
              <li>Starts precisely with an <span className="font-bold text-emerald-600 dark:text-emerald-400">ATG</span> (Methionine) codon.</li>
              <li>Ends precisely with a Stop codon (<span className="font-bold text-rose-500">TAA, TAG, or TGA</span>).</li>
              <li>Minimum ORF length is set to <span className="font-semibold">30 bp</span> (10 amino acids).</li>
            </ul>
          </div>
        </div>

        {/* ORF list */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-750 dark:text-slate-355 uppercase tracking-wide">
              Discovered Open Reading Frames ({orfs.length})
            </label>
            {orfs.length > 0 && (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic">
                Click any ORF card to select & analyze its amino acid chain
              </span>
            )}
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {orfs.map((orf, idx) => {
              const isSelected = activeOrfIdx === idx;
              const codons = getOrfCodons(orf.sequence);

              return (
                <div
                  key={idx}
                  onClick={() => handleSelectOrf(idx)}
                  className={`bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-3 transition-all relative cursor-pointer ${
                    isSelected 
                      ? 'border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/20' 
                      : 'border-slate-200 dark:border-slate-850 hover:border-slate-355 dark:hover:border-slate-700 hover:shadow-sm'
                  }`}
                >
                  {/* ORF Stats Header */}
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex gap-2">
                      <span className={`font-bold px-2 py-0.5 rounded ${
                        isSelected 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        Frame {orf.frame}
                      </span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        Position {orf.start}..{orf.end}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {orf.length} bp | {orf.proteinLength} AA
                    </span>
                  </div>

                  {/* Peptide Display */}
                  <div className="space-y-1" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      <span>Peptide Sequence</span>
                      <button
                        onClick={(e) => handleCopy(orf.protein, idx, e)}
                        className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5 font-bold"
                      >
                        {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy Peptide
                      </button>
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-950/40 rounded-lg font-mono text-xs break-all text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800/60">
                      {orf.protein}
                    </div>
                  </div>

                  {/* Interactive Peptide Chain & Highlighted Codons */}
                  {isSelected && (
                    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-indigo-650 dark:text-indigo-350 uppercase tracking-wide">
                          Interactive Translation Chain
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium italic">
                          Click any codon to see full properties
                        </span>
                      </div>

                      {/* Beads-on-a-string visual polypeptide chain */}
                      <div className="flex flex-wrap items-center gap-y-3.5 gap-x-1 p-3 bg-slate-50 dark:bg-slate-950/30 rounded-xl border border-slate-200/60 dark:border-slate-800 max-h-52 overflow-y-auto">
                        {codons.map((c, cIdx) => {
                          const prop = getAminoAcidProperty(c.aa, c.isStart, c.isStop);
                          const isCodonSelected = selectedCodonIdx === cIdx;
                          const selectionClass = isCodonSelected 
                            ? 'ring-4 ring-indigo-500 scale-110 z-10 border-indigo-600 dark:border-indigo-400 shadow-md' 
                            : 'hover:scale-105 hover:shadow-sm active:scale-95';

                          return (
                            <React.Fragment key={cIdx}>
                              <button
                                type="button"
                                onClick={() => setSelectedCodonIdx(isCodonSelected ? null : cIdx)}
                                className={`relative flex flex-col items-center justify-center w-11 h-11 rounded-full border text-center transition-all cursor-pointer focus:outline-none select-none
                                  ${prop.colorClass} ${selectionClass}
                                `}
                                title={`${c.codon} → ${c.name} (${prop.category})`}
                              >
                                <span className="text-[9px] font-mono opacity-85 leading-none">{c.codon}</span>
                                <span className="text-[12px] font-extrabold leading-none mt-0.5">{c.aa}</span>
                                
                                {/* start/stop mini labels */}
                                {c.isStart && (
                                  <span className="absolute -top-1.5 bg-emerald-650 text-[6px] px-1 rounded-full text-white font-black border border-white dark:border-slate-900 leading-none py-0.5">
                                    START
                                  </span>
                                )}
                                {c.isStop && (
                                  <span className="absolute -top-1.5 bg-rose-650 text-[6px] px-1 rounded-full text-white font-black border border-white dark:border-slate-900 leading-none py-0.5">
                                    STOP
                                  </span>
                                )}
                              </button>
                              {cIdx < codons.length - 1 && (
                                <div className="h-0.5 w-1.5 bg-slate-300 dark:bg-slate-700 self-center" />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* Chemical properties legend panel */}
                      <div className="bg-white dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800/80 space-y-2 text-[11px]">
                        <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Amino Acid Chemical Groupings
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          <div className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950/40">
                            <span className="inline-block w-4 h-4 rounded-full bg-emerald-500 border border-emerald-600 text-center text-[8px] text-white font-extrabold flex items-center justify-center">M</span>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Start Codon</span>
                              <span className="text-[9px] text-slate-400 leading-none">Methionine (ATG)</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950/40">
                            <span className="inline-block w-4 h-4 rounded-full bg-rose-500 border border-rose-600 text-center text-[8px] text-white font-extrabold flex items-center justify-center">*</span>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Stop Codon</span>
                              <span className="text-[9px] text-slate-400 leading-none">TAA, TAG, TGA (*)</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950/40">
                            <span className="inline-block w-4 h-4 rounded-full bg-amber-100 border border-amber-300 dark:bg-amber-950/40 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-center text-[8px] font-bold flex items-center justify-center">A</span>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Nonpolar</span>
                              <span className="text-[9px] text-slate-450 leading-none">A, V, L, I, P, F, W, M, G</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950/40">
                            <span className="inline-block w-4 h-4 rounded-full bg-cyan-100 border border-cyan-300 dark:bg-cyan-950/40 dark:border-cyan-800 text-cyan-900 dark:text-cyan-200 text-center text-[8px] font-bold flex items-center justify-center">S</span>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Polar Uncharged</span>
                              <span className="text-[9px] text-slate-450 leading-none">S, T, C, Y, N, Q</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950/40">
                            <span className="inline-block w-4 h-4 rounded-full bg-purple-100 border border-purple-300 dark:bg-purple-950/40 dark:border-purple-800 text-purple-900 dark:text-purple-200 text-center text-[8px] font-bold flex items-center justify-center">K</span>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Basic (+)</span>
                              <span className="text-[9px] text-slate-450 leading-none">Lys (K), Arg (R), His (H)</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950/40">
                            <span className="inline-block w-4 h-4 rounded-full bg-pink-100 border border-pink-300 dark:bg-pink-950/40 dark:border-pink-800 text-pink-900 dark:text-pink-200 text-center text-[8px] font-bold flex items-center justify-center">D</span>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-none">Acidic (-)</span>
                              <span className="text-[9px] text-slate-450 leading-none">Asp (D), Glu (E)</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Selected Codon full info details */}
                      {selectedCodonIdx !== null && codons[selectedCodonIdx] && (() => {
                        const c = codons[selectedCodonIdx];
                        const prop = getAminoAcidProperty(c.aa, c.isStart, c.isStop);
                        return (
                          <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/30 dark:border-indigo-900/15 rounded-xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wide flex items-center gap-1">
                                <Info className="w-3.5 h-3.5 text-indigo-500" /> Codon #{selectedCodonIdx + 1} details
                              </span>
                              <button 
                                onClick={() => setSelectedCodonIdx(null)}
                                className="text-[9px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 uppercase"
                              >
                                Dismiss
                              </button>
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-center text-xs">
                              <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Codon</div>
                                <div className="text-xs font-extrabold text-slate-800 dark:text-white font-mono">{c.codon}</div>
                              </div>
                              <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">1-Letter</div>
                                <div className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">{c.aa}</div>
                              </div>
                              <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">3-Letter</div>
                                <div className="text-xs font-extrabold text-slate-800 dark:text-white font-mono">{c.three}</div>
                              </div>
                              <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Chemical Class</div>
                                <div className="text-[9px] font-bold text-slate-700 dark:text-slate-300 truncate" title={prop.category}>
                                  {prop.category}
                                </div>
                              </div>
                            </div>
                            <div className="bg-white dark:bg-slate-900 p-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-400 uppercase text-[8px] tracking-wider">Full AA Name</span>
                                <span className="font-bold text-indigo-650 dark:text-indigo-350">{c.name}</span>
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

                  {/* Nucleotide sequence */}
                  <details 
                    className="text-xs group"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <summary className="cursor-pointer text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 select-none font-semibold">
                      View nucleotide sequence
                    </summary>
                    <div className="mt-2 p-2.5 bg-slate-50 dark:bg-slate-950/40 rounded-lg font-mono text-[11px] break-all text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800/40">
                      {orf.sequence}
                    </div>
                  </details>
                </div>
              );
            })}

            {orfs.length === 0 && (
              <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <Compass className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-600 dark:text-slate-400 font-medium">No ORFs detected.</p>
                <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Try loading the example or paste a longer sequence containing standard start (ATG) and stop (TAA, TAG, TGA) codons.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
