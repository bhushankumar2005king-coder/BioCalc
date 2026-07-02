import React, { useState } from 'react';
import { 
  Dna, Copy, Check, Trash2, HelpCircle, Download, FileText, Printer 
} from 'lucide-react';
import { validateRna, calculateRnaMw } from '../utils/bioUtils';
import { downloadTextFile, downloadCsvFile, generateLabReportHeader } from '../utils/exportUtils';
import FastaUpload from './FastaUpload';

export default function RnaMolecularWeight() {
  const [sequence, setSequence] = useState('');
  const [copiedType, setCopiedType] = useState<'seq' | 'res' | null>(null);

  const validation = validateRna(sequence);
  const cleanSeq = validation.cleaned;

  const mwDa = calculateRnaMw(cleanSeq);
  const mwKda = mwDa / 1000;
  const mwMda = mwDa / 1000000;

  const aCount = (cleanSeq.match(/A/g) || []).length;
  const uCount = (cleanSeq.match(/U/g) || []).length;
  const gCount = (cleanSeq.match(/G/g) || []).length;
  const cCount = (cleanSeq.match(/C/g) || []).length;
  const ambiguousCount = cleanSeq.length - (aCount + uCount + gCount + cCount);

  const totalBases = cleanSeq.length;

  const handleCopy = (text: string, type: 'seq' | 'res') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const loadExample = () => {
    setSequence('AUGCGUAGCUAGCUA');
  };

  const handleExportTxt = () => {
    let report = generateLabReportHeader('RNA Molecular Weight Calculator');
    report += `Sequence Length: ${totalBases} bases
Molecular Weight (Da): ${mwDa.toFixed(2)} Da
Molecular Weight (kDa): ${mwKda.toFixed(4)} kDa
Molecular Weight (MDa): ${mwMda.toFixed(6)} MDa

Base Counts & Composition:
- Adenine (A): ${aCount} (${totalBases > 0 ? ((aCount / totalBases) * 100).toFixed(1) : 0}%)
- Uracil (U): ${uCount} (${totalBases > 0 ? ((uCount / totalBases) * 100).toFixed(1) : 0}%)
- Guanine (G): ${gCount} (${totalBases > 0 ? ((gCount / totalBases) * 100).toFixed(1) : 0}%)
- Cytosine (C): ${cCount} (${totalBases > 0 ? ((cCount / totalBases) * 100).toFixed(1) : 0}%)
${ambiguousCount > 0 ? `- Ambiguous: ${ambiguousCount}\n` : ''}

Original Sequence:
${sequence}
`;
    downloadTextFile(report, 'BioCalc_RNA_MW_Report.txt');
  };

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Unit'],
      ['Sequence Length', totalBases.toString(), 'bases'],
      ['Molecular Weight', mwDa.toFixed(2), 'Da'],
      ['Molecular Weight', mwKda.toFixed(4), 'kDa'],
      ['Molecular Weight', mwMda.toFixed(6), 'MDa'],
      ['Adenine (A) Count', aCount.toString(), 'bases'],
      ['Uracil (U) Count', uCount.toString(), 'bases'],
      ['Guanine (G) Count', gCount.toString(), 'bases'],
      ['Cytosine (C) Count', cCount.toString(), 'bases']
    ];
    downloadCsvFile(rows, 'BioCalc_RNA_MW.csv');
  };

  return (
    <div id="rna-mw-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Dna className="w-5 h-5 text-purple-500" />
          RNA Molecular Weight Calculator
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Calculate the molecular weight and composition of single-stranded RNA sequences using accurate biological parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              RNA Sequence (5' → 3')
            </label>
            <div className="flex gap-2 text-xs">
              <button
                onClick={loadExample}
                className="text-purple-600 dark:text-purple-400 hover:underline font-semibold"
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
              placeholder="e.g. AUGCGUAGCUAGCUA or drag in a FASTA file..."
              className="w-full h-44 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {totalBases}
            </div>
          </div>

          {!validation.valid && sequence.length > 0 && (
            <div className="p-3 bg-red-50/80 dark:bg-red-950/50 text-red-900 dark:text-red-100 border border-red-200 dark:border-red-800/60 rounded-xl text-xs font-medium shadow-sm">
              Sequence contains invalid characters. Uracil (U) is accepted instead of Thymine (T) in RNA.
            </div>
          )}

          <FastaUpload
            onSequenceLoaded={(parsed) => setSequence(parsed)}
            allowedType="RNA"
          />

          <div className="p-4 bg-purple-50/80 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800/60 rounded-xl space-y-1.5 text-xs shadow-sm">
            <h4 className="font-bold text-purple-900 dark:text-purple-200 uppercase tracking-wide flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> RNA Biochemistry Note
            </h4>
            <p className="text-purple-950 dark:text-purple-100 leading-relaxed font-medium">
              Standard ssRNA weight calculations include a terminal water hydration addition (+18.02 Da). Each RNA residue utilizes average molecular weights of Adenosine, Uridine, Guanosine, and Cytidine monophosphates.
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-850 dark:text-white text-xs uppercase tracking-wider">
                RNA Metrics
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleExportTxt}
                  title="Lab Report"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={handleExportCsv}
                  title="CSV"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <button
                  onClick={() => window.print()}
                  title="Print"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mass Display */}
            <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 border border-purple-500/10 dark:border-purple-500/20 rounded-xl p-5 text-center space-y-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
                Molecular Weight (ssRNA)
              </span>
              <div className="text-3xl font-extrabold text-slate-850 dark:text-white tracking-tight">
                {mwDa.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-lg font-semibold text-purple-500">Da</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 mt-2">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {mwKda.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span> kDa
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {mwMda.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                  </span> MDa
                </div>
              </div>
            </div>

            {/* Stats list */}
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Total Bases</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {totalBases} bases
                </span>
              </div>

              {/* Progress bars for A, U, G, C */}
              <div className="pt-2 space-y-2.5">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  Nucleotide Frequencies
                </span>
                <div className="grid grid-cols-2 gap-4">
                  {/* A & U */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-blue-600 dark:text-blue-400">A</span>
                      <span className="text-slate-500">{aCount} ({totalBases > 0 ? ((aCount/totalBases)*100).toFixed(1) : 0}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-blue-500 h-full rounded-full" 
                        style={{ width: `${totalBases > 0 ? (aCount/totalBases)*100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-rose-600 dark:text-rose-400">U</span>
                      <span className="text-slate-500">{uCount} ({totalBases > 0 ? ((uCount/totalBases)*100).toFixed(1) : 0}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-rose-500 h-full rounded-full" 
                        style={{ width: `${totalBases > 0 ? (uCount/totalBases)*100 : 0}%` }}
                      />
                    </div>
                  </div>

                  {/* G & C */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">G</span>
                      <span className="text-slate-500">{gCount} ({totalBases > 0 ? ((gCount/totalBases)*100).toFixed(1) : 0}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full" 
                        style={{ width: `${totalBases > 0 ? (gCount/totalBases)*100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-amber-600 dark:text-amber-400">C</span>
                      <span className="text-slate-500">{cCount} ({totalBases > 0 ? ((cCount/totalBases)*100).toFixed(1) : 0}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-500 h-full rounded-full" 
                        style={{ width: `${totalBases > 0 ? (cCount/totalBases)*100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {totalBases > 0 && (
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleCopy(cleanSeq, 'seq')}
                  className="flex-1 py-1.5 px-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-750 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedType === 'seq' ? 'Copied Seq!' : 'Copy RNA Seq'}
                </button>
                <button
                  onClick={() => handleCopy(mwDa.toFixed(2), 'res')}
                  className="flex-1 py-1.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-650 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedType === 'res' ? 'Copied MW!' : 'Copy MW Result'}
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
