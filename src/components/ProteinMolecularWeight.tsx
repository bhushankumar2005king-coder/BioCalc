import React, { useState } from 'react';
import { 
  Dna, Copy, Check, Trash2, HelpCircle, Download, FileText, Printer, Grid, Table2 
} from 'lucide-react';
import { validateProtein, calculateProteinMw } from '../utils/bioUtils';
import { AMINO_ACIDS, AMINO_ACID_MAP } from '../data/aminoAcids';
import { downloadTextFile, downloadCsvFile, generateLabReportHeader } from '../utils/exportUtils';
import FastaUpload from './FastaUpload';

export default function ProteinMolecularWeight() {
  const [sequence, setSequence] = useState('');
  const [copiedType, setCopiedType] = useState<'seq' | 'res' | null>(null);

  const validation = validateProtein(sequence);
  const cleanSeq = validation.cleaned;

  const mwDa = calculateProteinMw(cleanSeq);
  const mwKda = mwDa / 1000;

  const totalLength = cleanSeq.length;

  // Calculate detailed composition frequency
  const frequencyMap: Record<string, number> = {};
  for (let i = 0; i < cleanSeq.length; i++) {
    const char = cleanSeq[i];
    frequencyMap[char] = (frequencyMap[char] || 0) + 1;
  }

  // Build a unique list of amino acids in the order they first appear in the protein sequence
  const uniqueAAsInOrder: string[] = [];
  const seenAAs = new Set<string>();
  for (let i = 0; i < cleanSeq.length; i++) {
    const char = cleanSeq[i];
    // Ensure we only process standard standard letters that map to amino acids
    if (AMINO_ACID_MAP.has(char) && !seenAAs.has(char)) {
      seenAAs.add(char);
      uniqueAAsInOrder.push(char);
    }
  }

  // Create compositions in order of first appearance in sequence (or default list if empty)
  const compositions = totalLength > 0
    ? uniqueAAsInOrder.map((letter) => {
        const aa = AMINO_ACID_MAP.get(letter)!;
        const freq = frequencyMap[letter] || 0;
        const percentage = (freq / totalLength) * 100;
        return {
          ...aa,
          freq,
          percentage
        };
      })
    : AMINO_ACIDS.map((aa) => {
        return {
          ...aa,
          freq: 0,
          percentage: 0
        };
      });

  const handleCopy = (text: string, type: 'seq' | 'res') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const loadExample = () => {
    setSequence('MGALVK');
  };

  const handleExportTxt = () => {
    let report = generateLabReportHeader('Protein Molecular Weight Calculator');
    report += `Sequence Length: ${totalLength} AA
Molecular Weight (Da): ${mwDa.toFixed(2)} Da
Molecular Weight (kDa): ${mwKda.toFixed(4)} kDa

Amino Acid Composition Breakdown:
----------------------------------------------------------------------
Letter | Name | 3-Letter | Frequency | Percentage
----------------------------------------------------------------------
`;
    compositions.forEach((comp) => {
      report += `${comp.letter}      | ${comp.fullName.padEnd(12)} | ${comp.threeLetter}      | ${comp.freq.toString().padEnd(9)} | ${comp.percentage.toFixed(1)}%\n`;
    });

    report += `\nOriginal Peptide Sequence:
${sequence}
`;
    downloadTextFile(report, 'BioCalc_Protein_MW_Report.txt');
  };

  const handleExportCsv = () => {
    const rows = [
      ['Amino Acid', 'Full Name', '3-Letter', 'Frequency', 'Percentage (%)'],
      ...compositions.map((comp) => [
        comp.letter,
        comp.fullName,
        comp.threeLetter,
        comp.freq.toString(),
        comp.percentage.toFixed(2)
      ])
    ];
    downloadCsvFile(rows, 'BioCalc_Protein_Composition.csv');
  };

  return (
    <div id="protein-mw-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Grid className="w-5 h-5 text-emerald-500" />
          Protein Molecular Weight & Composition
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Input a peptide or protein sequence to determine precise macromolecular weight, residue counts, and detailed amino acid composition metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Protein Peptide Sequence (1-Letter Code)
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
              placeholder="e.g. MGALVK or drag in a protein FASTA file..."
              className="w-full h-40 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {totalLength} AA
            </div>
          </div>

          {!validation.valid && sequence.length > 0 && (
            <div className="p-3 bg-red-50/80 dark:bg-red-950/50 text-red-900 dark:text-red-100 border border-red-200 dark:border-red-800/60 rounded-xl text-xs font-medium shadow-sm">
              Sequence contains invalid characters. Standard polypeptide residues consist only of standard 20 amino acid codes. (Excluded characters: <code className="font-bold">{validation.invalidChars.join(', ')}</code>)
            </div>
          )}

          <FastaUpload
            onSequenceLoaded={(parsed) => setSequence(parsed)}
            allowedType="Protein"
          />

          {/* Composition breakdown table inside the tool */}
          {totalLength > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                  <Table2 className="w-4 h-4 text-emerald-500" />
                  Amino Acid Abundance Breakdown
                </span>
                <button
                  onClick={handleExportCsv}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                >
                  Export CSV
                </button>
              </div>
              <div className="overflow-x-auto max-h-60">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 sticky top-0 uppercase tracking-wide text-[10px]">
                    <tr>
                      <th className="p-2.5">Letter</th>
                      <th className="p-2.5">3-Letter</th>
                      <th className="p-2.5">Full Name</th>
                      <th className="p-2.5">Frequency</th>
                      <th className="p-2.5">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {compositions.map((comp) => (
                      <tr key={comp.letter} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-2.5 font-mono font-bold text-slate-800 dark:text-slate-200">{comp.letter}</td>
                        <td className="p-2.5 text-slate-600 dark:text-slate-400">{comp.threeLetter}</td>
                        <td className="p-2.5 text-slate-700 dark:text-slate-300 font-medium">{comp.fullName}</td>
                        <td className="p-2.5 text-slate-700 dark:text-slate-350 font-semibold">{comp.freq}</td>
                        <td className="p-2.5">
                          <div className="flex items-center gap-2">
                            <span className="w-10 font-bold text-slate-850 dark:text-white">{comp.percentage.toFixed(1)}%</span>
                            <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full" style={{ width: `${comp.percentage}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-850 dark:text-white text-xs uppercase tracking-wider">
                Polypeptide Weight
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
            <div className="bg-gradient-to-br from-emerald-500/5 to-blue-500/5 border border-emerald-500/10 dark:border-emerald-500/20 rounded-xl p-5 text-center space-y-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
                Molecular Weight (Protein)
              </span>
              <div className="text-3xl font-extrabold text-slate-850 dark:text-white tracking-tight">
                {mwDa.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-lg font-semibold text-emerald-500">Da</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 mt-2 flex justify-center gap-1">
                Average peptide mass is <span className="font-semibold text-slate-700 dark:text-slate-300">{(mwKda).toLocaleString(undefined, { maximumFractionDigits: 4 })}</span> kDa
              </div>
            </div>

            {/* Protein table summary panel */}
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Amino Acid Length</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {totalLength} residues
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Unique Amino Acids</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {compositions.filter(c => c.freq > 0).length} of 20
                </span>
              </div>
            </div>

            {totalLength > 0 && (
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleCopy(cleanSeq, 'seq')}
                  className="flex-1 py-1.5 px-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-750 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedType === 'seq' ? 'Copied Peptide!' : 'Copy Peptide'}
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
