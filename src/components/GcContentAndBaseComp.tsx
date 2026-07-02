import React, { useState } from 'react';
import { 
  BarChart2, Copy, Check, Trash2, PieChart 
} from 'lucide-react';
import { validateDna } from '../utils/bioUtils';
import FastaUpload from './FastaUpload';

export default function GcContentAndBaseComp() {
  const [dna, setDna] = useState('');
  const [copied, setCopied] = useState(false);

  const validation = validateDna(dna);
  const cleanDna = validation.cleaned;

  const length = cleanDna.length;
  const aCount = (cleanDna.match(/A/g) || []).length;
  const tCount = (cleanDna.match(/T/g) || []).length;
  const gCount = (cleanDna.match(/G/g) || []).length;
  const cCount = (cleanDna.match(/C/g) || []).length;
  const otherCount = length - (aCount + tCount + gCount + cCount);

  const knownTotal = aCount + tCount + gCount + cCount;
  const gcPercent = knownTotal > 0 ? ((gCount + cCount) / knownTotal) * 100 : 0;
  const atPercent = knownTotal > 0 ? ((aCount + tCount) / knownTotal) * 100 : 0;

  const aPercent = length > 0 ? (aCount / length) * 100 : 0;
  const tPercent = length > 0 ? (tCount / length) * 100 : 0;
  const gPercent = length > 0 ? (gCount / length) * 100 : 0;
  const cPercent = length > 0 ? (cCount / length) * 100 : 0;
  const otherPercent = length > 0 ? (otherCount / length) * 100 : 0;

  // Pie chart calculation
  // We can draw a beautiful donut chart with SVG using stroke-dasharray!
  // Donut circumference = 2 * Math.PI * radius. Let r=50, circumference = 314.16
  const r = 50;
  const circ = 2 * Math.PI * r;
  const gcStrokeDash = (gcPercent / 100) * circ;
  const atStrokeDash = circ - gcStrokeDash;

  const handleCopy = () => {
    navigator.clipboard.writeText(`GC Content: ${gcPercent.toFixed(2)}%, AT Content: ${atPercent.toFixed(2)}%`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const loadExample = () => {
    setDna('ATGCGTAGCTAGCTAGCTAGCTAGCTAG');
  };

  return (
    <div id="gc-content-calc" className="space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-emerald-500" />
          GC Content & Base Composition
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Calculate the exact proportion of G-C vs A-T pairs in your DNA/RNA sequence, with built-in interactive visualizations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side Inputs */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Sequence Input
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
              placeholder="e.g. ATGCGTAGCTAGCTAG or drag in a FASTA file..."
              className="w-full h-44 p-4 font-mono text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="absolute bottom-3 right-3 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">
              Length: {length} bp
            </div>
          </div>

          <FastaUpload
            onSequenceLoaded={(parsed) => setDna(parsed)}
            allowedType="DNA"
          />
        </div>

        {/* Right Side Results & Charts */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Composition Metrics
              </span>
              {length > 0 && (
                <button
                  onClick={handleCopy}
                  className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all text-xs font-semibold flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied Stats' : 'Copy'}
                </button>
              )}
            </div>

            {length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic">
                Please enter a sequence on the left to generate composition metrics and visual charts.
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Visual Charts Container */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                  
                  {/* Donut Chart for GC content */}
                  <div className="flex flex-col items-center space-y-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                      GC vs AT Content
                    </span>
                    <div className="relative w-36 h-36">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                        {/* Background / AT circle */}
                        <circle
                          cx="60"
                          cy="60"
                          r={r}
                          fill="transparent"
                          stroke="#e2e8f0" // Slate 200 / AT Color background
                          className="dark:stroke-slate-800"
                          strokeWidth="14"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r={r}
                          fill="transparent"
                          stroke="#f59e0b" // AT Amber
                          strokeWidth="14"
                          strokeDasharray={circ}
                          strokeDashoffset={0}
                        />
                        {/* GC Stroke */}
                        <circle
                          cx="60"
                          cy="60"
                          r={r}
                          fill="transparent"
                          stroke="#6366f1" // GC Indigo
                          strokeWidth="14"
                          strokeDasharray={`${gcStrokeDash} ${atStrokeDash}`}
                          strokeDashoffset={0}
                        />
                      </svg>
                      {/* Inside details */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-extrabold text-slate-850 dark:text-white">
                          {gcPercent.toFixed(0)}%
                        </span>
                        <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                          GC Content
                        </span>
                      </div>
                    </div>
                    {/* Legends */}
                    <div className="flex gap-4 text-xs font-semibold pt-1">
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-indigo-500 rounded-sm" /> GC ({gcPercent.toFixed(1)}%)
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-amber-500 rounded-sm" /> AT ({atPercent.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Bar charts for individual bases */}
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block text-center md:text-left">
                      Single Base Abundance
                    </span>
                    <div className="space-y-2">
                      {[
                        { label: 'Adenine (A)', count: aCount, percent: aPercent, colorClass: 'bg-blue-500' },
                        { label: 'Thymine (T)', count: tCount, percent: tPercent, colorClass: 'bg-rose-500' },
                        { label: 'Guanine (G)', count: gCount, percent: gPercent, colorClass: 'bg-emerald-500' },
                        { label: 'Cytosine (C)', count: cCount, percent: cPercent, colorClass: 'bg-amber-500' },
                        ...(otherCount > 0 ? [{ label: 'Ambiguous (N)', count: otherCount, percent: otherPercent, colorClass: 'bg-slate-400' }] : [])
                      ].map((item) => (
                        <div key={item.label} className="text-xs space-y-1">
                          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                            <span>{item.label}</span>
                            <span>{item.count} ({item.percent.toFixed(1)}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                            <div className={`${item.colorClass} h-full rounded-full`} style={{ width: `${item.percent}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Text summary cards */}
                <div className="grid grid-cols-2 gap-3 text-xs pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="p-3 bg-indigo-50/30 dark:bg-indigo-950/5 border border-indigo-100 dark:border-indigo-900/10 rounded-xl space-y-0.5">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Total GC Count</span>
                    <div className="text-lg font-bold text-slate-800 dark:text-white">
                      {gCount + cCount} bases
                    </div>
                  </div>
                  <div className="p-3 bg-amber-50/30 dark:bg-amber-950/5 border border-amber-100 dark:border-amber-900/10 rounded-xl space-y-0.5">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Total AT Count</span>
                    <div className="text-lg font-bold text-slate-800 dark:text-white">
                      {aCount + tCount} bases
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
