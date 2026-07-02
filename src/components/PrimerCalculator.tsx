import React, { useState } from 'react';
import { 
  Dna, Copy, Check, Trash2, HelpCircle, AlertTriangle 
} from 'lucide-react';
import { validateDna, calculatePrimerMetrics } from '../utils/bioUtils';

export default function PrimerCalculator() {
  const [primer, setPrimer] = useState('');
  const [copied, setCopied] = useState<'seq' | 'res' | null>(null);

  const validation = validateDna(primer);
  const cleanPrimer = validation.cleaned;

  const metrics = calculatePrimerMetrics(cleanPrimer);

  const handleCopy = (text: string, type: 'seq' | 'res') => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 1500);
  };

  const loadExample = () => {
    setPrimer('CCGATCGATCGAATCGATCG');
  };

  return (
    <div id="primer-calc-hub" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Dna className="w-5 h-5 text-emerald-500" />
          PCR Primer Oligo Property Calculator
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Calculate Melting Temperature ($T_m$), GC content, Molecular Weight, and identify self-structures or primer-hairpin loops.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input area */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Oligonucleotide / Primer Sequence (5' → 3')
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
                onClick={() => setPrimer('')}
                className="text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <input
              type="text"
              value={primer}
              onChange={(e) => setPrimer(e.target.value.toUpperCase())}
              placeholder="e.g. ATGCGTAGCTAGCTAG..."
              className="w-full p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 uppercase"
            />
            <div className="absolute right-4 top-4 text-xs font-semibold text-slate-500">
              Length: {cleanPrimer.length} bp
            </div>
          </div>

          {!validation.valid && primer.length > 0 && (
            <div className="p-3 bg-red-50/80 dark:bg-red-950/50 text-red-900 dark:text-red-100 border border-red-200 dark:border-red-800/60 rounded-xl text-xs font-medium shadow-sm">
              Oligonucleotides must consist only of valid nucleotide symbols (A, T, G, C).
            </div>
          )}

          {/* Hairpin Warning Card */}
          {metrics.hairpinWarning && (
            <div className="flex gap-3 p-4 bg-amber-50/80 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-100 rounded-xl text-xs font-medium shadow-sm">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">Self-Structure Warning</span>
                {metrics.hairpinWarning}
              </div>
            </div>
          )}

          {/* Guidelines info card */}
          <div className="p-4 bg-emerald-50/80 dark:bg-emerald-950/50 rounded-xl space-y-2 border border-emerald-200 dark:border-emerald-800/60 shadow-sm">
            <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Standard Primer Design Guidelines
            </h4>
            <ul className="list-disc pl-4 text-[11px] text-emerald-950 dark:text-emerald-100 space-y-1 font-medium">
              <li><strong>Length</strong>: Typically 18 to 24 nucleotides.</li>
              <li><strong>Melting Temp (Tm)</strong>: Optimally 55°C to 65°C.</li>
              <li><strong>GC Content</strong>: Aim for 40% to 60% to ensure strong binding.</li>
              <li><strong>3' Clamp</strong>: Ending in G or C (e.g., GC or CC) improves polymerase binding specificity.</li>
            </ul>
          </div>
        </div>

        {/* Results output */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl p-5 space-y-5 shadow-sm">
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider block border-b border-slate-100 dark:border-slate-850 pb-2">
              Primer Properties
            </span>

            {cleanPrimer.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic">
                Please enter a primer sequence on the left to analyze thermodynamic properties.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Big Tm output */}
                <div className="p-4 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-500/10 dark:border-emerald-500/20 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                    Melting Temperature ($T_m$)
                  </span>
                  <div className="text-3xl font-black text-slate-850 dark:text-white">
                    {metrics.tm.toFixed(1)} <span className="text-lg font-bold text-emerald-500">°C</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block pt-1 leading-normal">
                    {cleanPrimer.length < 14
                      ? 'Calculated using Wallace/Basic formula (2*(A+T) + 4*(G+C))'
                      : 'Calculated using standard salt-adjusted thermodynamic estimation'}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 font-medium">Primer Length</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{metrics.length} bp</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 font-medium">GC Content</span>
                    <span className={`font-bold ${metrics.gcContent >= 40 && metrics.gcContent <= 60 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {metrics.gcContent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-850">
                    <span className="text-slate-500 font-medium">Molecular Weight</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{metrics.mw.toLocaleString(undefined, { maximumFractionDigits: 1 })} Da</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => handleCopy(cleanPrimer, 'seq')}
                    className="flex-1 py-1.5 px-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-750 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied === 'seq' ? 'Copied!' : 'Copy Sequence'}
                  </button>
                  <button
                    onClick={() => handleCopy(`Melting Temp: ${metrics.tm.toFixed(1)}°C, GC Content: ${metrics.gcContent.toFixed(1)}%`, 'res')}
                    className="flex-1 py-1.5 px-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied === 'res' ? 'Copied Results!' : 'Copy Results'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
