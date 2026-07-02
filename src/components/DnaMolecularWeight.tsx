import React, { useState, useEffect } from 'react';
import { 
  FileText, Copy, Trash2, HelpCircle, AlertTriangle, 
  Settings, Download, Printer, ArrowLeftRight, Undo2, Redo2 
} from 'lucide-react';
import { validateDna, calculateDnaMw, estimateExtinctionCoefficient, estimateDnaMwFromLength } from '../utils/bioUtils';
import { downloadTextFile, downloadCsvFile, generateLabReportHeader } from '../utils/exportUtils';
import FastaUpload from './FastaUpload';

export default function DnaMolecularWeight() {
  const [mode, setMode] = useState<'sequence' | 'length'>('sequence');
  
  // Sequence Mode states (with simple undo/redo history)
  const [sequence, setSequence] = useState('');
  const [history, setHistory] = useState<string[]>(['']);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  const [isDoubleStranded, setIsDoubleStranded] = useState(true);

  // Length Mode states
  const [fragmentLength, setFragmentLength] = useState<number>(1000);

  // Notification / Copied feedback state
  const [copiedText, setCopiedText] = useState<'seq' | 'res' | null>(null);

  // Sync state to history when manually modified
  const updateSequenceWithHistory = (newSeq: string) => {
    // Prevent duplicate entries in history
    if (newSeq === history[historyIndex]) return;
    
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSeq);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setSequence(newSeq);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setSequence(history[prevIdx]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setSequence(history[nextIdx]);
    }
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if focus is on inputs
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        // Allow standard typing but catch special shortcuts if needed
      }
      
      // Ctrl+Z (Undo)
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl+Y (Redo)
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
      // Ctrl+Shift+Z (Redo)
      if ((e.ctrlKey || e.metaKey) && e.key === 'Z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history]);

  // Validation
  const validation = validateDna(sequence);
  const cleanSeq = validation.cleaned;
  const isSequenceValid = validation.valid && cleanSeq.length > 0;

  // Exact calculations (Mode 1)
  const mwDa = calculateDnaMw(cleanSeq, isDoubleStranded);
  const mwKda = mwDa / 1000;
  const mwMda = mwDa / 1000000;

  const aCount = (cleanSeq.match(/A/g) || []).length;
  const tCount = (cleanSeq.match(/T/g) || []).length;
  const gCount = (cleanSeq.match(/G/g) || []).length;
  const cCount = (cleanSeq.match(/C/g) || []).length;
  const ambiguousCount = cleanSeq.length - (aCount + tCount + gCount + cCount);

  const totalKnown = aCount + tCount + gCount + cCount;
  const gcPercent = totalKnown > 0 ? ((gCount + cCount) / totalKnown) * 100 : 0;
  const atPercent = totalKnown > 0 ? ((aCount + tCount) / totalKnown) * 100 : 0;

  const gcRatio = aCount > 0 || tCount > 0 ? (gCount + cCount) / (aCount + tCount) : 0;
  const atRatio = gCount > 0 || cCount > 0 ? (aCount + tCount) / (gCount + cCount) : 0;

  const extCoeff = estimateExtinctionCoefficient(cleanSeq, isDoubleStranded);

  // Average calculations (Mode 2)
  const estMwDa = estimateDnaMwFromLength(fragmentLength, isDoubleStranded);
  const estMwKda = estMwDa / 1000;
  const estMwMda = estMwDa / 1000000;

  // Example Loader
  const loadExample = () => {
    const example = 'ATGCGTAGCTAGCTAGCTAGCTAGCTAG';
    updateSequenceWithHistory(example);
  };

  const handleCopy = (text: string, type: 'seq' | 'res') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Export as TXT / Lab Report
  const handleExportTxt = () => {
    let report = generateLabReportHeader('DNA Molecular Weight Calculator');
    
    if (mode === 'sequence') {
      report += `Mode: Exact DNA Sequence Analysis
Strandedness: ${isDoubleStranded ? 'Double Stranded (dsDNA)' : 'Single Stranded (ssDNA)'}
Sequence Length: ${cleanSeq.length} bp
Molecular Weight (Da): ${mwDa.toFixed(2)} Da
Molecular Weight (kDa): ${mwKda.toFixed(4)} kDa
Molecular Weight (MDa): ${mwMda.toFixed(6)} MDa

Base Counts & Composition:
- Adenine (A): ${aCount} (${cleanSeq.length > 0 ? ((aCount / cleanSeq.length) * 100).toFixed(1) : 0}%)
- Thymine (T): ${tCount} (${cleanSeq.length > 0 ? ((tCount / cleanSeq.length) * 100).toFixed(1) : 0}%)
- Guanine (G): ${gCount} (${cleanSeq.length > 0 ? ((gCount / cleanSeq.length) * 100).toFixed(1) : 0}%)
- Cytosine (C): ${cCount} (${cleanSeq.length > 0 ? ((cCount / cleanSeq.length) * 100).toFixed(1) : 0}%)
${ambiguousCount > 0 ? `- Ambiguous (N, R, Y, etc.): ${ambiguousCount}\n` : ''}
GC Content: ${gcPercent.toFixed(2)}%
AT Content: ${atPercent.toFixed(2)}%
GC/AT Ratio: ${gcRatio.toFixed(3)}
Estimated Extinction Coefficient: ${extCoeff.toLocaleString()} L/(mol·cm)

Original Sequence:
${sequence}
`;
    } else {
      report += `Mode: Fragment Length Estimation
Strandedness: ${isDoubleStranded ? 'Double Stranded (dsDNA)' : 'Single Stranded (ssDNA)'}
Fragment Length: ${fragmentLength} bp
Estimated Molecular Weight (Da): ${estMwDa.toFixed(2)} Da
Estimated Molecular Weight (kDa): ${estMwKda.toFixed(4)} kDa
Estimated Molecular Weight (MDa): ${estMwMda.toFixed(6)} MDa

Scientific Notes:
This calculation utilizes the standard molecular biochemistry estimation of ~660 Da per base pair for double-stranded DNA (dsDNA) and ~330 Da per nucleotide for single-stranded DNA (ssDNA). Exact weights may vary based on base composition.
`;
    }

    downloadTextFile(report, `BioCalc_DNA_MW_Report.txt`);
  };

  // Export as CSV
  const handleExportCsv = () => {
    let rows: string[][] = [];
    if (mode === 'sequence') {
      rows = [
        ['Metric', 'Value', 'Unit'],
        ['Sequence Length', cleanSeq.length.toString(), 'bp'],
        ['Strandedness', isDoubleStranded ? 'Double' : 'Single', 'strands'],
        ['Molecular Weight', mwDa.toFixed(2), 'Da'],
        ['Molecular Weight', mwKda.toFixed(4), 'kDa'],
        ['Molecular Weight', mwMda.toFixed(6), 'MDa'],
        ['Adenine (A) Count', aCount.toString(), 'bases'],
        ['Thymine (T) Count', tCount.toString(), 'bases'],
        ['Guanine (G) Count', gCount.toString(), 'bases'],
        ['Cytosine (C) Count', cCount.toString(), 'bases'],
        ['GC Content', gcPercent.toFixed(2), '%'],
        ['AT Content', atPercent.toFixed(2), '%'],
        ['GC/AT Ratio', gcRatio.toFixed(3), ''],
        ['Extinction Coefficient', extCoeff.toString(), 'L/(mol*cm)']
      ];
    } else {
      rows = [
        ['Metric', 'Value', 'Unit'],
        ['Fragment Length', fragmentLength.toString(), 'bp'],
        ['Strandedness', isDoubleStranded ? 'Double' : 'Single', 'strands'],
        ['Estimated MW (Da)', estMwDa.toFixed(2), 'Da'],
        ['Estimated MW (kDa)', estMwKda.toFixed(4), 'kDa'],
        ['Estimated MW (MDa)', estMwMda.toFixed(6), 'MDa']
      ];
    }
    downloadCsvFile(rows, `BioCalc_DNA_MW.csv`);
  };

  // Custom print-ready dialogue
  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="dna-mw-calc" className="space-y-6">
      {/* Tool Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-500" />
          DNA Molecular Weight Calculator
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Calculate the exact molecular weight of your DNA sequence or estimate molecular weight based on fragment size.
        </p>
      </div>

      {/* Mode Selectors */}
      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg max-w-sm">
        <button
          onClick={() => setMode('sequence')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
            mode === 'sequence'
              ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          DNA Sequence
        </button>
        <button
          onClick={() => setMode('length')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
            mode === 'length'
              ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Fragment Length
        </button>
      </div>

      {/* Main Grid: Controls vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Input Controls */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Strandedness & Undo/Redo Action bar */}
          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Strands:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="radio"
                  checked={isDoubleStranded}
                  onChange={() => setIsDoubleStranded(true)}
                  className="accent-emerald-500"
                />
                Double-stranded (dsDNA)
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="radio"
                  checked={!isDoubleStranded}
                  onChange={() => setIsDoubleStranded(false)}
                  className="accent-emerald-500"
                />
                Single-stranded (ssDNA)
              </label>
            </div>

            {mode === 'sequence' && (
              <div className="flex items-center gap-1">
                <button
                  disabled={historyIndex <= 0}
                  onClick={handleUndo}
                  title="Undo (Ctrl+Z)"
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  disabled={historyIndex >= history.length - 1}
                  onClick={handleRedo}
                  title="Redo (Ctrl+Y)"
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {mode === 'sequence' ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  Paste DNA Sequence
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={loadExample}
                    className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Load Example
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    onClick={() => updateSequenceWithHistory('')}
                    className="text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                </div>
              </div>

              {/* Large Input Area */}
              <div className="relative">
                <textarea
                  value={sequence}
                  onChange={(e) => updateSequenceWithHistory(e.target.value)}
                  placeholder="e.g. ATGCGTAGCTAGCTAGCTAGCTAGCTAG or drag in a FASTA file..."
                  className="w-full h-40 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                />
                <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded font-mono">
                  Length: {cleanSeq.length} | Char count: {sequence.length}
                </div>
              </div>

              {/* Warnings/Validation */}
              {validation.hasAmbiguity && (
                <div className="flex gap-2 p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-100 rounded-xl text-xs font-medium shadow-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <div>
                    <span className="font-bold">Ambiguity codes detected!</span> Characters like N, R, Y, etc. are handled by distributing average values. Accuracy might differ slightly from 100% exact bases.
                  </div>
                </div>
              )}

              {!validation.valid && (
                <div className="flex gap-2 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-red-900 dark:text-red-100 rounded-xl text-xs font-medium shadow-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                  <div>
                    <span className="font-bold">Invalid character sequence!</span> Exclude these non-nucleotide symbols: <code className="font-bold">{validation.invalidChars.join(', ')}</code>. Only A, T, G, C, and standard degeneracy codes are allowed.
                  </div>
                </div>
              )}

              {/* FASTA upload widget */}
              <FastaUpload
                onSequenceLoaded={(parsedSeq, filename) => {
                  updateSequenceWithHistory(parsedSeq);
                }}
                allowedType="DNA"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                DNA Fragment Length (bp)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="10000000"
                  value={fragmentLength || ''}
                  onChange={(e) => setFragmentLength(Math.max(1, parseInt(e.target.value) || 0))}
                  className="flex-1 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100 text-sm"
                />
                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">base pairs (bp)</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {[100, 500, 1000, 5000, 15000].map((len) => (
                  <button
                    key={len}
                    onClick={() => setFragmentLength(len)}
                    className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    {len} bp
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Scientific/Educational Note box */}
          <div className="p-4 bg-emerald-50/80 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 rounded-xl space-y-2 shadow-sm">
            <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Scientific Reference
            </h4>
            <p className="text-[11px] text-emerald-950 dark:text-emerald-100 leading-relaxed font-medium">
              {mode === 'sequence'
                ? 'Linear dsDNA calculations add 36.04 Da for terminal -H and -OH ends. Linear ssDNA adds 18.02 Da. The extinction coefficient at 260nm uses the biopolymer nearest-neighbor average coefficient.'
                : 'Since the exact base-pair composition is unknown in fragment estimates, we assume the global biochemistry average molecular weight: 660 Da per base pair for dsDNA and 330 Da per base for ssDNA.'}
            </p>
          </div>
        </div>

        {/* Right Side: Results output */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-850 dark:text-white text-sm uppercase tracking-wider">
                Calculated Results
              </h3>
              
              {/* Export Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleExportTxt}
                  title="Download Txt Lab Report"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-all"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={handleExportCsv}
                  title="Export to CSV"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-all"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <button
                  onClick={handlePrint}
                  title="Print Report"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-all"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mass Display Card */}
            <div className="bg-gradient-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-500/10 dark:border-emerald-500/20 rounded-xl p-5 text-center space-y-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
                Estimated Molecular Weight
              </span>
              <div className="text-3xl font-extrabold text-slate-850 dark:text-white tracking-tight">
                {mode === 'sequence' ? mwDa.toLocaleString(undefined, { maximumFractionDigits: 2 }) : estMwDa.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-lg font-semibold text-emerald-500">Da</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 mt-2">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {mode === 'sequence' ? mwKda.toLocaleString(undefined, { maximumFractionDigits: 4 }) : estMwKda.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span> kDa
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {mode === 'sequence' ? mwMda.toLocaleString(undefined, { maximumFractionDigits: 6 }) : estMwMda.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                  </span> MDa
                </div>
              </div>
            </div>

            {/* Key statistics list */}
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Strands</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {isDoubleStranded ? 'Double Stranded' : 'Single Stranded'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Sequence Length</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {mode === 'sequence' ? `${cleanSeq.length} bp` : `${fragmentLength} bp`}
                </span>
              </div>

              {mode === 'sequence' && (
                <>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">GC Content</span>
                    <span className="font-bold text-slate-800 dark:text-emerald-400">
                      {gcPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">AT Content</span>
                    <span className="font-bold text-slate-800 dark:text-teal-400">
                      {atPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">GC / AT Ratio</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {gcRatio.toFixed(3)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Extinction Coefficient</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200" title="L/(mol·cm)">
                      {extCoeff.toLocaleString()}
                    </span>
                  </div>

                  {/* Nucleotide frequency progress bars */}
                  <div className="pt-2 space-y-2.5">
                    <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                      Base Percentages
                    </span>
                    <div className="grid grid-cols-2 gap-4">
                      {/* A & T */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-blue-600 dark:text-blue-400">A</span>
                          <span className="text-slate-500">{aCount} ({cleanSeq.length > 0 ? ((aCount/cleanSeq.length)*100).toFixed(1) : 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-blue-500 h-full rounded-full" 
                            style={{ width: `${cleanSeq.length > 0 ? (aCount/cleanSeq.length)*100 : 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-rose-600 dark:text-rose-400">T</span>
                          <span className="text-slate-500">{tCount} ({cleanSeq.length > 0 ? ((tCount/cleanSeq.length)*100).toFixed(1) : 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-rose-500 h-full rounded-full" 
                            style={{ width: `${cleanSeq.length > 0 ? (tCount/cleanSeq.length)*100 : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* G & C */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">G</span>
                          <span className="text-slate-500">{gCount} ({cleanSeq.length > 0 ? ((gCount/cleanSeq.length)*100).toFixed(1) : 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full rounded-full" 
                            style={{ width: `${cleanSeq.length > 0 ? (gCount/cleanSeq.length)*100 : 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-amber-600 dark:text-amber-400">C</span>
                          <span className="text-slate-500">{cCount} ({cleanSeq.length > 0 ? ((cCount/cleanSeq.length)*100).toFixed(1) : 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full rounded-full" 
                            style={{ width: `${cleanSeq.length > 0 ? (cCount/cleanSeq.length)*100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Actions Footer */}
            {mode === 'sequence' && cleanSeq.length > 0 && (
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleCopy(cleanSeq, 'seq')}
                  className="flex-1 py-1.5 px-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-750 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedText === 'seq' ? 'Copied Seq!' : 'Copy DNA Seq'}
                </button>
                <button
                  onClick={() => handleCopy(mwDa.toFixed(2), 'res')}
                  className="flex-1 py-1.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-650 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedText === 'res' ? 'Copied MW!' : 'Copy MW Result'}
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
