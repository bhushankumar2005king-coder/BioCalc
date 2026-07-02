/**
 * Utility functions for exporting bioinformatics calculations
 */
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  cleanSequence,
  calculateDnaMw,
  reverseSequence,
  complementSequence,
  reverseComplementSequence,
  dnaToRna,
  translateDna,
  calculateRnaMw,
  calculateProteinMw,
  findOrfs,
  calculatePrimerMetrics
} from './bioUtils';

export function downloadTextFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCsvFile(rows: string[][], filename: string) {
  const csvContent = rows
    .map((row) =>
      row
        .map((val) => {
          const escaped = (val || '').toString().replace(/"/g, '""');
          if (escaped.includes(',') || escaped.includes('\n') || escaped.includes('"')) {
            return `"${escaped}"`;
          }
          return escaped;
        })
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateLabReportHeader(title: string): string {
  const now = new Date();
  return `======================================================================
                     BIOCALC - LAB REPORT
                     Generated: ${now.toLocaleString()}
======================================================================
Tool: ${title}
----------------------------------------------------------------------
`;
}

export function generateDynamicReport(toolName: string): string {
  const container = document.getElementById('active-tool-container');
  if (!container) return 'No active tool container found.';

  const now = new Date();
  let report = `======================================================================
                         BIOCALC - REPORT
                     Generated: ${now.toLocaleString()}
======================================================================
Tool: ${toolName}
----------------------------------------------------------------------\n\n`;

  // 1. Find all user inputs / textareas / text inputs
  const sequenceInputs = Array.from(container.querySelectorAll('textarea, input[type="text"]'));
  if (sequenceInputs.length > 0) {
    report += `[INPUT SEQUENCES / STRINGS]\n`;
    sequenceInputs.forEach((el) => {
      const inputEl = el as HTMLTextAreaElement | HTMLInputElement;
      const label = inputEl.previousElementSibling?.textContent?.trim() || 
                    inputEl.parentElement?.querySelector('label')?.textContent?.trim() || 
                    'Input Sequence';
      const val = inputEl.value.trim();
      const displayVal = val.length > 300 ? val.substring(0, 300) + `... [Truncated. Total length: ${val.length} bp]` : val;
      report += `${label}:\n${displayVal || '(empty)'}\n\n`;
    });
  }

  const inputs = container.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="text"])');
  if (inputs.length > 0) {
    let hasInputs = false;
    inputs.forEach((input) => {
      const val = (input as HTMLInputElement).value.trim();
      if (val) {
        if (!hasInputs) {
          report += `[INPUT METRICS & PARAMETERS]\n`;
          hasInputs = true;
        }
        const label = input.previousElementSibling?.textContent?.trim() || 
                      input.parentElement?.querySelector('label')?.textContent?.trim() || 
                      input.getAttribute('placeholder') || 
                      'Parameter';
        report += `- ${label}: ${val}\n`;
      }
    });
    if (hasInputs) report += `\n`;
  }

  // Checkboxes & Radios (settings)
  const toggles = container.querySelectorAll('input[type="checkbox"], input[type="radio"]');
  if (toggles.length > 0) {
    let hasToggles = false;
    toggles.forEach((tog) => {
      const inputEl = tog as HTMLInputElement;
      if (inputEl.checked) {
        if (!hasToggles) {
          report += `[ACTIVE SETTINGS & CONFIGURATION]\n`;
          hasToggles = true;
        }
        const label = inputEl.nextElementSibling?.textContent?.trim() || 
                      inputEl.parentElement?.textContent?.trim() || 
                      inputEl.id || 
                      'Option';
        report += `- Active: ${label}\n`;
      }
    });
    if (hasToggles) report += `\n`;
  }

  // 2. Find results and key metrics
  report += `[CALCULATED PARAMETERS & RESULTS]\n`;
  
  const mainResults = container.querySelectorAll('.text-2xl, .text-3xl, .text-4xl, .font-extrabold');
  mainResults.forEach((el) => {
    if (el.tagName === 'H1' || el.tagName === 'H2' || el.closest('#app-header') || el.closest('.text-center')) return;
    const text = el.textContent?.trim();
    if (text && text.length < 50 && !text.includes('BioCalc')) {
      const label = el.previousElementSibling?.textContent?.trim() || 
                    el.parentElement?.querySelector('span')?.textContent?.trim() || 
                    'Result Metric';
      if (label && label !== text) {
        report += `* ${label}: ${text}\n`;
      }
    }
  });

  const statRows = container.querySelectorAll('.flex.justify-between, .grid.grid-cols-2');
  let extractedKeys = new Set<string>();
  
  statRows.forEach((row) => {
    if (row.children.length === 2) {
      const key = row.children[0].textContent?.trim();
      const val = row.children[1].textContent?.trim();
      if (key && val && key.length < 40 && val.length < 60 && !extractedKeys.has(key)) {
        if (key.includes('Back') || val.includes('Back') || key.includes('Theme') || val.includes('Theme')) return;
        report += `- ${key}: ${val}\n`;
        extractedKeys.add(key);
      }
    }
  });

  report += `\n======================================================================
               THANK YOU FOR USING BIOCALC LAB SUITE
======================================================================`;

  return report;
}

export function generateDynamicHtmlReport(toolName: string): string {
  const container = document.getElementById('active-tool-container');
  if (!container) return 'No active tool container found.';

  const now = new Date();
  let inputsHtml = '';
  let resultsHtml = '';
  
  // 1. Textareas (Sequences) and text inputs
  const sequenceInputs = Array.from(container.querySelectorAll('textarea, input[type="text"]'));
  sequenceInputs.forEach((el) => {
    const inputEl = el as HTMLTextAreaElement | HTMLInputElement;
    const label = inputEl.previousElementSibling?.textContent?.trim() || 
                  inputEl.parentElement?.querySelector('label')?.textContent?.trim() || 
                  'Input Sequence';
    const val = inputEl.value.trim();
    if (val) {
      inputsHtml += `
        <div class="mb-4">
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">${label}</label>
          <div class="bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono text-[11px] break-all whitespace-pre-wrap max-h-48 overflow-y-auto text-slate-700">${val}</div>
        </div>
      `;
    }
  });

  // 2. Regular Inputs
  const inputs = container.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="text"])');
  let regularInputs = '';
  inputs.forEach((input) => {
    const val = (input as HTMLInputElement).value.trim();
    if (val) {
      const label = input.previousElementSibling?.textContent?.trim() || 
                    input.parentElement?.querySelector('label')?.textContent?.trim() || 
                    input.getAttribute('placeholder') || 
                    'Parameter';
      regularInputs += `
        <tr class="border-b border-slate-100">
          <td class="py-2 text-xs font-semibold text-slate-500">${label}</td>
          <td class="py-2 text-xs text-right font-mono text-slate-800 font-bold">${val}</td>
        </tr>
      `;
    }
  });

  if (regularInputs) {
    inputsHtml += `
      <div class="mb-4">
        <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Input Parameters</label>
        <table class="w-full">
          <tbody>${regularInputs}</tbody>
        </table>
      </div>
    `;
  }

  // 3. Settings/Toggles
  const toggles = container.querySelectorAll('input[type="checkbox"], input[type="radio"]');
  let toggleItems = '';
  toggles.forEach((tog) => {
    const inputEl = tog as HTMLInputElement;
    if (inputEl.checked) {
      const label = inputEl.nextElementSibling?.textContent?.trim() || 
                    inputEl.parentElement?.textContent?.trim() || 
                    inputEl.id || 
                    'Option';
      toggleItems += `<span class="inline-block bg-slate-50 border border-slate-200 text-slate-650 text-[10px] px-2.5 py-1 rounded-full mr-1.5 mb-1.5 font-semibold">${label}</span>`;
    }
  });

  if (toggleItems) {
    inputsHtml += `
      <div class="mb-4">
        <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Active Settings</label>
        <div class="flex flex-wrap">${toggleItems}</div>
      </div>
    `;
  }

  // 4. Main Results (Mass displays, highlights)
  const mainResults = container.querySelectorAll('.text-2xl, .text-3xl, .text-4xl, .font-extrabold');
  let mainResHtml = '';
  mainResults.forEach((el) => {
    if (el.tagName === 'H1' || el.tagName === 'H2' || el.closest('#app-header') || el.closest('.text-center')) return;
    const text = el.textContent?.trim();
    if (text && text.length < 50 && !text.includes('BioCalc')) {
      const label = el.previousElementSibling?.textContent?.trim() || 
                    el.parentElement?.querySelector('span')?.textContent?.trim() || 
                    'Result Metric';
      if (label && label !== text) {
        mainResHtml += `
          <div class="bg-emerald-50 border border-emerald-100/60 rounded-xl p-4 text-center mb-4">
            <span class="block text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1">${label}</span>
            <div class="text-xl font-black text-slate-900 tracking-tight">${text}</div>
          </div>
        `;
      }
    }
  });

  // 5. Secondary Results & Stats List
  const statRows = container.querySelectorAll('.flex.justify-between, .grid.grid-cols-2');
  let resultsRows = '';
  let extractedKeys = new Set<string>();

  statRows.forEach((row) => {
    if (row.children.length === 2) {
      const key = row.children[0].textContent?.trim();
      const val = row.children[1].textContent?.trim();
      if (key && val && key.length < 40 && val.length < 60 && !extractedKeys.has(key)) {
        if (key.includes('Back') || val.includes('Back') || key.includes('Theme') || val.includes('Theme')) return;
        resultsRows += `
          <tr class="border-b border-slate-100 hover:bg-slate-50/50">
            <td class="py-2 text-xs text-slate-500 font-semibold">${key}</td>
            <td class="py-2 text-xs text-right font-bold text-slate-800 font-mono">${val}</td>
          </tr>
        `;
        extractedKeys.add(key);
      }
    }
  });

  if (resultsRows) {
    resultsHtml += `
      <div>
        <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Calculated Metrics</label>
        <table class="w-full">
          <tbody>${resultsRows}</tbody>
        </table>
      </div>
    `;
  }

  // Combine into template
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BioCalc Report - ${toolName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @media print {
      .no-print { display: none !important; }
      body { background: white; color: black; padding: 0 !important; }
      .container-box { border: none !important; box-shadow: none !important; padding: 0 !important; }
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-850 p-4 md:p-8 font-sans">
  <div class="container-box max-w-4xl mx-auto bg-white border border-slate-200/80 shadow-lg rounded-2xl overflow-hidden p-6 md:p-8 space-y-6">
    
    <!-- Actions Bar -->
    <div class="flex justify-between items-center border-b border-slate-100 pb-4 no-print">
      <div class="flex items-center gap-2">
        <span class="bg-emerald-500 text-white text-[10px] px-2.5 py-1 rounded-full font-extrabold uppercase tracking-widest">LAB ANALYSIS REPORT</span>
        <span class="text-xs text-slate-400 font-bold">${now.toLocaleDateString()}</span>
      </div>
      <div class="flex gap-2">
        <button onclick="window.print()" class="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-all shadow-sm flex items-center gap-1.5">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
          Print / Save PDF
        </button>
      </div>
    </div>

    <!-- Lab Header -->
    <div class="flex justify-between items-center border-b border-slate-200 pb-5">
      <div>
        <h1 class="text-xl font-black text-slate-900 tracking-tight">BIOCALC</h1>
        <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Automated Bioinformatics Lab System</p>
      </div>
      <div class="text-right text-[11px] text-slate-500 space-y-0.5 font-semibold">
        <div><span class="text-slate-400">REPORT ID:</span> BC-${Math.random().toString(36).substring(2, 9).toUpperCase()}</div>
        <div><span class="text-slate-400">DATE:</span> ${now.toLocaleString()}</div>
      </div>
    </div>

    <!-- Tool Title -->
    <div>
      <h2 class="text-base font-bold text-slate-800 uppercase tracking-wide border-l-4 border-emerald-500 pl-2.5">${toolName} Analysis</h2>
      <p class="text-xs text-slate-400 mt-1">This document details bioinformatics parameters computed instantly via the BioCalc offline-first biochemical mathematical engine.</p>
    </div>

    <!-- Report Columns -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
      <!-- Left Column: Inputs -->
      <div class="space-y-5">
        <h3 class="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Inputs
        </h3>
        ${inputsHtml || '<p class="text-xs text-slate-400 italic">No custom sequence inputs found.</p>'}
      </div>

      <!-- Right Column: Outputs -->
      <div class="space-y-5">
        <h3 class="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Results
        </h3>
        ${mainResHtml}
        ${resultsHtml || '<p class="text-xs text-slate-400 italic">No output metrics found.</p>'}
      </div>
    </div>

    <!-- Footer Disclaimer -->
    <div class="border-t border-slate-200 pt-5 text-[9px] text-slate-400 leading-relaxed text-center">
      Disclaimer: This report was compiled using client-side mathematical computations. Consensus biological estimates are aligned with biochemically recognized salt indices and consensus weights. For laboratory and academic research only.
      <p class="mt-1 font-bold text-slate-500">© 2026 BioCalc. All rights reserved.</p>
    </div>

  </div>
</body>
</html>`;
}

/**
 * Capture-and-Print the DOM elements including SVGs, charts, and values.
 * Opens in a new window to completely bypass cross-origin iframe print blocks.
 */
export function printElement(elId: string, toolName: string, toolId?: string): boolean {
  const container = document.getElementById(elId);
  if (!container) return false;

  const textarea = container.querySelector('textarea');
  const textInput = container.querySelector('input[type="text"]');
  const rawSeq = textarea 
    ? textarea.value.trim() 
    : (textInput ? (textInput as HTMLInputElement).value.trim() : '');
  
  // Clean sequence helper
  const cleanSeq = cleanSequence(rawSeq);
  const now = new Date();

  // Define scientific coloring
  const getAaColor = (aa: string) => {
    const hydrophobic = new Set(['A', 'V', 'L', 'I', 'P', 'F', 'W', 'M']);
    const polarUncharged = new Set(['G', 'S', 'T', 'C', 'Y', 'N', 'Q']);
    const positive = new Set(['K', 'R', 'H']);
    const negative = new Set(['D', 'E']);
    
    if (hydrophobic.has(aa)) return '#f97316'; // Orange
    if (polarUncharged.has(aa)) return '#10b981'; // Emerald
    if (positive.has(aa)) return '#3b82f6'; // Blue
    if (negative.has(aa)) return '#ef4444'; // Red
    return '#64748b'; // Slate (special / unknown)
  };

  // Generate dynamic scientific parameters & custom SVG diagrams based on active tool ID
  let customDiagramHtml = '';
  let metricsTableHtml = '';
  
  // 1. Fallback / default demonstration sequence if user left textarea empty
  let isDemoMode = false;
  let activeSeq = cleanSeq;
  if (!activeSeq) {
    isDemoMode = true;
    if (toolId === 'protein-mw') {
      activeSeq = 'MSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKFICTTGKLPVPWPTLVTTFSYGVQCFSRYPDHMKQHDFFKSAMPEGYVQERTIFFKDDGNYKTRAEVKFEGDTLVNRIELKGIDFKEDGNILGHKLEYNYNSHNVYIMADKQKNGIKVNFKIRHNIEDGSVQLADHYQQNTPIGDGPVLLPDNHYLSTQSALSKDPNEKRDHMVLLEFVTAAGITHGMDELYK';
    } else if (toolId === 'primer-calc') {
      activeSeq = 'CCGTACTACCGTGACTAGC';
    } else {
      activeSeq = 'ATGCGTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAG';
    }
  }

  // 2. Perform robust biochemical math calculations
  if (toolId === 'dna-mw') {
    const ssMw = calculateDnaMw(activeSeq, false);
    const dsMw = calculateDnaMw(activeSeq, true);
    const len = activeSeq.length;
    const a = (activeSeq.match(/A/g) || []).length;
    const t = (activeSeq.match(/T/g) || []).length;
    const g = (activeSeq.match(/G/g) || []).length;
    const c = (activeSeq.match(/C/g) || []).length;
    const gc = len > 0 ? ((g + c) / len) * 100 : 0;
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Double-Stranded MW</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${dsMw.toLocaleString(undefined, {maximumFractionDigits: 2})} g/mol (Da)</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Single-Stranded MW</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${ssMw.toLocaleString(undefined, {maximumFractionDigits: 2})} g/mol (Da)</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Sequence Length</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${len} bp</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">G-C Content</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #059669; font-family: monospace; text-align: right;">${gc.toFixed(2)}%</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Base Counts</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #334155; font-family: monospace; text-align: right;">A: ${a} | T: ${t} | G: ${g} | C: ${c}</td>
      </tr>
    `;

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Double-Helix Structural Model</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="90" viewBox="0 0 600 90" style="display:block; max-width:100%;">
            ${Array.from({length: 38}).map((_, i) => {
              const x = 30 + i * 14.5;
              const y1 = 45 + 22 * Math.sin((x - 30) * Math.PI / 60);
              const y2 = 45 - 22 * Math.sin((x - 30) * Math.PI / 60);
              return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#cbd5e1" stroke-width="1.5" />`;
            }).join('')}
            <path d="M 30,25 Q 60,67 90,25 T 150,25 T 210,25 T 270,25 T 330,25 T 390,25 T 450,25 T 510,25 T 570,25" fill="none" stroke="#10b981" stroke-width="3.5" stroke-linecap="round" />
            <path d="M 30,65 Q 60,23 90,65 T 150,65 T 210,65 T 270,65 T 330,65 T 390,65 T 450,65 T 510,65 T 570,65" fill="none" stroke="#047857" stroke-width="2.5" stroke-dasharray="4,4" stroke-linecap="round" />
            <text x="15" y="28" font-size="10" font-family="monospace" font-weight="bold" fill="#047857">5'</text>
            <text x="578" y="28" font-size="10" font-family="monospace" font-weight="bold" fill="#047857">3'</text>
            <text x="15" y="68" font-size="10" font-family="monospace" font-weight="bold" fill="#047857">3'</text>
            <text x="578" y="68" font-size="10" font-family="monospace" font-weight="bold" fill="#047857">5'</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'dna-utils') {
    const original = activeSeq;
    const rev = reverseSequence(activeSeq);
    const comp = complementSequence(activeSeq);
    const revComp = reverseComplementSequence(activeSeq);
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Original (5' &rarr; 3')</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right; word-break: break-all;">${original}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Complement (3' &rarr; 5')</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #059669; font-family: monospace; text-align: right; word-break: break-all;">${comp}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Reverse (3' &rarr; 5')</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #475569; font-family: monospace; text-align: right; word-break: break-all;">${rev}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Reverse Complement (5' &rarr; 3')</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #1e3a8a; font-family: monospace; text-align: right; word-break: break-all;">${revComp}</td>
      </tr>
    `;

    const dispSeq5 = original.substring(0, 24) + (original.length > 24 ? '...' : '');
    const dispComp3 = comp.substring(0, 24) + (comp.length > 24 ? '...' : '');
    const bondLines = Array.from({length: Math.min(original.length, 24)}).map(() => '|').join('') + (original.length > 24 ? '   ' : '');

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Hybridization Alignment Track</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px; font-family:monospace; font-size:12px; font-weight:bold;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="95" viewBox="0 0 600 95" style="display:block; max-width:100%;">
            <text x="30" y="32" fill="#64748b" font-family="sans-serif" font-size="11">Original (5' &rarr; 3'):</text>
            <text x="170" y="32" fill="#0f172a" letter-spacing="5">${dispSeq5}</text>
            
            <text x="170" y="51" fill="#94a3b8" letter-spacing="5">${bondLines}</text>
            
            <text x="30" y="70" fill="#64748b" font-family="sans-serif" font-size="11">Complement (3' &rarr; 5'):</text>
            <text x="170" y="70" fill="#059669" letter-spacing="5">${dispComp3}</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'dna-rna') {
    const coding = activeSeq;
    const template = complementSequence(activeSeq);
    const rna = dnaToRna(activeSeq);
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Coding DNA Strand (5' &rarr; 3')</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #1e3a8a; font-family: monospace; text-align: right; word-break: break-all;">${coding}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Template DNA Strand (3' &rarr; 5')</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #475569; font-family: monospace; text-align: right; word-break: break-all;">${template}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Transcribed mRNA (5' &rarr; 3')</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #059669; font-family: monospace; text-align: right; word-break: break-all;">${rna}</td>
      </tr>
    `;

    const dispSeq5 = coding.substring(0, 24) + (coding.length > 24 ? '...' : '');
    const dispComp3 = template.substring(0, 24) + (template.length > 24 ? '...' : '');
    const dispRna5 = rna.substring(0, 24) + (rna.length > 24 ? '...' : '');

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Transcription Bubbling Mechanics</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px; font-family:monospace; font-size:11px; font-weight:bold;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="110" viewBox="0 0 600 110" style="display:block; max-width:100%;">
            <text x="30" y="30" fill="#64748b" font-family="sans-serif">Coding DNA (5' &rarr; 3'):</text>
            <text x="180" y="30" fill="#2563eb" letter-spacing="4">${dispSeq5}</text>
            
            <text x="30" y="55" fill="#64748b" font-family="sans-serif">Template DNA (3' &rarr; 5'):</text>
            <text x="180" y="55" fill="#475569" letter-spacing="4">${dispComp3}</text>
            
            <path d="M 145,43 L 160,43 L 154,38 M 160,43 L 154,48" fill="none" stroke="#f59e0b" stroke-width="2.5" />
            
            <text x="30" y="85" fill="#047857" font-family="sans-serif">mRNA Product (5' &rarr; 3'):</text>
            <text x="180" y="85" fill="#10b981" letter-spacing="4">${dispRna5}</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'dna-protein') {
    const translation = translateDna(activeSeq, 1);
    const rnaSeq = dnaToRna(activeSeq);
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Open Reading Frame (Frame +1)</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right; word-break: break-all;">${activeSeq}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Transcribed mRNA Strand</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 700; color: #475569; font-family: monospace; text-align: right; word-break: break-all;">${rnaSeq}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Translated Amino Peptide</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #059669; font-family: monospace; text-align: right; word-break: break-all;">${translation.protein}</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Total Residues Count</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #1e3a8a; font-family: monospace; text-align: right;">${translation.protein.length} residues (AA)</td>
      </tr>
    `;

    const codonsList: string[] = [];
    const aaList: string[] = [];
    for (let i = 0; i < Math.min(activeSeq.length - 2, 24); i += 3) {
      const codon = dnaToRna(activeSeq.substring(i, i + 3));
      codonsList.push(codon);
      // Translation matching
      const aa = translateDna(activeSeq.substring(i, i + 3), 1).protein;
      aaList.push(aa || 'X');
    }

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Ribosomal Translation Mapping</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px; font-family:monospace; font-size:11px; font-weight:bold;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="120" viewBox="0 0 600 120" style="display:block; max-width:100%;">
            <text x="30" y="32" fill="#64748b" font-family="sans-serif" font-size="11">mRNA Codons:</text>
            <g transform="translate(150, 15)">
              ${codonsList.map((c, idx) => `
                <g transform="translate(${idx * 48}, 0)">
                  <rect x="0" y="0" width="38" height="20" fill="#f1f5f9" stroke="#cbd5e1" rx="4" />
                  <text x="19" y="14" text-anchor="middle" fill="#334155" font-size="11">${c}</text>
                  <path d="M 19,20 L 19,34" stroke="#94a3b8" stroke-width="1.5" fill="none" />
                  <circle cx="19" cy="45" r="11" fill="${getAaColor(aaList[idx])}" stroke="#ffffff" stroke-width="1.5" />
                  <text x="19" y="49" text-anchor="middle" fill="#ffffff" font-size="10" font-family="sans-serif" font-weight="900">${aaList[idx]}</text>
                </g>
              `).join('')}
            </g>
            <text x="30" y="70" fill="#047857" font-family="sans-serif" font-size="11">Ribosome Chain:</text>
            <text x="30" y="102" font-size="9" fill="#64748b" font-family="sans-serif" font-weight="normal">Residues Legend: Blue = Charged(+), Red = Charged(-), Green = Polar, Orange = Hydrophobic, Grey = Stop/Special</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'rna-mw') {
    const mw = calculateRnaMw(activeSeq);
    const len = activeSeq.length;
    const a = (activeSeq.match(/A/g) || []).length;
    const u = (activeSeq.match(/U/g) || []).length;
    const g = (activeSeq.match(/G/g) || []).length;
    const c = (activeSeq.match(/C/g) || []).length;
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">RNA Molecular Weight</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${mw.toLocaleString(undefined, {maximumFractionDigits: 2})} g/mol (Da)</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Sequence Length</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${len} bases</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Proportions Count</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #334155; font-family: monospace; text-align: right;">A: ${a} | U: ${u} | G: ${g} | C: ${c}</td>
      </tr>
    `;

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Single-Stranded RNA Ribbon Model</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="90" viewBox="0 0 600 90" style="display:block; max-width:100%;">
            <path d="M 30,45 Q 60,13 90,45 T 150,45 T 210,45 T 270,45 T 330,45 T 390,45 T 450,45 T 510,45 T 570,45" fill="none" stroke="#8b5cf6" stroke-width="3.5" stroke-linecap="round" />
            ${Array.from({length: 16}).map((_, i) => {
              const x = 45 + i * 33;
              const yStrand = 45 + 32 * Math.sin((x - 30) * Math.PI / 60);
              const isUp = Math.cos((x - 30) * Math.PI / 60) > 0;
              const yProj = yStrand + (isUp ? -15 : 15);
              const base = activeSeq[i % activeSeq.length] || 'A';
              return `
                <line x1="${x}" y1="${yStrand}" x2="${x}" y2="${yProj}" stroke="#a78bfa" stroke-width="2" />
                <circle cx="${x}" cy="${yProj}" r="7.5" fill="#4c1d95" />
                <text x="${x}" y="${yProj + 3}" font-size="8.5" font-family="monospace" font-weight="bold" fill="#ffffff" text-anchor="middle">${base}</text>
              `;
            }).join('')}
            <text x="25" y="24" font-size="10" font-family="monospace" font-weight="bold" fill="#7c3aed">ssRNA Backbone (5' &rarr; 3')</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'protein-mw') {
    const mw = calculateProteinMw(activeSeq);
    const len = activeSeq.length;
    
    // Count classifications
    let hydrophobic = 0, polar = 0, positive = 0, negative = 0, special = 0;
    const hydrophobicSet = new Set(['A', 'V', 'L', 'I', 'P', 'F', 'W', 'M']);
    const polarSet = new Set(['G', 'S', 'T', 'C', 'Y', 'N', 'Q']);
    const positiveSet = new Set(['K', 'R', 'H']);
    const negativeSet = new Set(['D', 'E']);
    
    for (let i = 0; i < activeSeq.length; i++) {
      const char = activeSeq[i];
      if (hydrophobicSet.has(char)) hydrophobic++;
      else if (polarSet.has(char)) polar++;
      else if (positiveSet.has(char)) positive++;
      else if (negativeSet.has(char)) negative++;
      else special++;
    }

    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Polypeptide MW</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${mw.toLocaleString(undefined, {maximumFractionDigits: 2})} Da (g/mol)</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${len} amino acids</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Residue Breakdown</td>
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #334155; font-family: monospace; text-align: right;">
          Hydrophobic: ${hydrophobic} | Polar: ${polar} | positive(+): ${positive} | negative(-): ${negative}
        </td>
      </tr>
    `;

    const aaResidues = activeSeq.substring(0, 18).split('');

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Polypeptide Structure Fold (Beads-on-a-String Model)</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="110" viewBox="0 0 600 110" style="display:block; max-width:100%;">
            <path d="M 35,55 Q 100,20 180,55 T 340,55 T 500,55" fill="none" stroke="#10b981" stroke-width="3" stroke-dasharray="2,2" />
            ${aaResidues.map((aa, idx) => {
              const x = 45 + idx * 28;
              const y = 55 + 24 * Math.sin(idx * 0.9);
              const color = getAaColor(aa);
              return `
                <circle cx="${x}" cy="${y}" r="11" fill="${color}" stroke="#ffffff" stroke-width="1.5" />
                <text x="${x}" y="${y + 3.5}" font-size="9" font-family="sans-serif" font-weight="900" fill="#ffffff" text-anchor="middle">${aa}</text>
              `;
            }).join('')}
            <text x="25" y="24" font-size="10" font-family="sans-serif" font-weight="bold" fill="#0f172a">Primary Amine Folding Track</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'gc-content') {
    const len = activeSeq.length;
    const g = (activeSeq.match(/G/g) || []).length;
    const c = (activeSeq.match(/C/g) || []).length;
    const a = (activeSeq.match(/A/g) || []).length;
    const t = (activeSeq.match(/T/g) || []).length;
    const knownTotal = a + t + g + c;
    const gcPercent = knownTotal > 0 ? ((g + c) / knownTotal) * 100 : 0;
    const atPercent = knownTotal > 0 ? ((a + t) / knownTotal) * 100 : 0;
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">G-C Percentage</td>
        <td style="padding: 10px 0; font-size: 14px; font-weight: 800; color: #059669; font-family: monospace; text-align: right;">${gcPercent.toFixed(2)}%</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">A-T Percentage</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #2563eb; font-family: monospace; text-align: right;">${atPercent.toFixed(2)}%</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">G-C Base Counts</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">G: ${g} | C: ${c} (Total: ${g+c} bp)</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">A-T Base Counts</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">A: ${a} | T: ${t} (Total: ${a+t} bp)</td>
      </tr>
    `;

    customDiagramHtml = `
      <div style="margin-bottom: 24px; text-align: center;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 12px; letter-spacing: 0.05em; text-align: left;">GC Content Analysis Gauge</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px; font-family:sans-serif; width:220px; margin:0 auto;">
          <svg xmlns="http://www.w3.org/2000/svg" width="220" height="135" viewBox="0 0 200 130" style="display:block; margin:0 auto; max-width:100%;">
            <path d="M 30,105 A 70,70 0 0,1 170,105" fill="none" stroke="#e2e8f0" stroke-width="14" stroke-linecap="round" />
            <path d="M 30,105 A 70,70 0 0,1 ${100 - 70 * Math.cos(gcPercent * Math.PI / 100)},${105 - 70 * Math.sin(gcPercent * Math.PI / 100)}" fill="none" stroke="#10b981" stroke-width="14" stroke-linecap="round" />
            <circle cx="100" cy="105" r="6" fill="#1e293b" />
            <line x1="100" y1="105" x2="${100 - 65 * Math.cos(gcPercent * Math.PI / 100)}" y2="${105 - 65 * Math.sin(gcPercent * Math.PI / 100)}" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round" />
            <text x="100" y="122" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">${gcPercent.toFixed(1)}% GC Content</text>
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'orf-finder') {
    const orfs = findOrfs(activeSeq, 15); // list even smaller ORFs for demo if short sequence
    
    let rowsOrfs = '';
    orfs.slice(0, 4).forEach((orf, i) => {
      rowsOrfs += `
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 0; font-size: 11px; font-weight: 700; color: #0f172a; font-family: monospace;">ORF ${i+1} (Frame +${orf.frame})</td>
          <td style="padding: 10px 0; font-size: 11px; font-weight: 600; color: #334155; font-family: monospace;">BP: ${orf.start}-${orf.end}</td>
          <td style="padding: 10px 0; font-size: 11px; font-weight: 700; color: #059669; font-family: monospace; text-align: right;">${orf.length} bp (${orf.proteinLength} aa)</td>
        </tr>
      `;
    });

    metricsTableHtml = rowsOrfs || `
      <tr>
        <td colspan="3" style="padding: 20px 0; text-align: center; font-size: 12px; color: #94a3b8; font-style: italic;">
          No Open Reading Frames found (minimum 30 bp). Try a larger nucleotide sequence.
        </td>
      </tr>
    `;

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Reading Frames & ORF Locations</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px; font-family:sans-serif; font-size:10px; font-weight:bold;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="110" viewBox="0 0 600 110" style="display:block; max-width:100%;">
            <line x1="40" y1="90" x2="560" y2="90" stroke="#cbd5e1" stroke-width="3" />
            <text x="40" y="103" fill="#94a3b8">1 bp</text>
            <text x="560" y="103" fill="#94a3b8" text-anchor="end">${activeSeq.length} bp</text>
            
            <text x="15" y="30" fill="#475569">Frame +1</text>
            <line x1="80" y1="26" x2="520" y2="26" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round" />
            ${orfs.slice(0, 3).map((orf, idx) => {
              const startX = 80 + (orf.start / activeSeq.length) * 440;
              const endX = 80 + (orf.end / activeSeq.length) * 440;
              const width = Math.max(endX - startX, 15);
              const color = idx === 0 ? '#10b981' : idx === 1 ? '#3b82f6' : '#f59e0b';
              return `
                <g>
                  <rect x="${startX}" y="21" width="${width}" height="10" fill="${color}" rx="3" />
                  <text x="${startX + width/2}" y="16" text-anchor="middle" font-size="8" fill="#334155">ORF ${idx+1} (${orf.length}bp)</text>
                </g>
              `;
            }).join('')}
            
            <text x="15" y="52" fill="#94a3b8">Frame +2</text>
            <line x1="80" y1="48" x2="520" y2="48" stroke="#f1f5f9" stroke-width="4" stroke-linecap="round" />
            <text x="15" y="74" fill="#94a3b8">Frame +3</text>
            <line x1="80" y1="70" x2="520" y2="70" stroke="#f1f5f9" stroke-width="4" stroke-linecap="round" />
          </svg>
        </div>
      </div>
    `;

  } else if (toolId === 'primer-calc') {
    const metrics = calculatePrimerMetrics(activeSeq);
    
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Melting Temperature (Tm)</td>
        <td style="padding: 10px 0; font-size: 14px; font-weight: 850; color: #ef4444; font-family: monospace; text-align: right;">${metrics.tm.toFixed(1)} &deg;C</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Primer Length</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${metrics.length} bases</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">G-C Percentage</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #059669; font-family: monospace; text-align: right;">${metrics.gcContent.toFixed(2)}%</td>
      </tr>
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Molecular Weight</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${metrics.mw.toLocaleString(undefined, {maximumFractionDigits: 2})} Da (g/mol)</td>
      </tr>
      ${metrics.hairpinWarning ? `
        <tr>
          <td colspan="2" style="padding: 10px 0; font-size: 11px; color: #b45309; background: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 10px; margin-top: 8px;">
            <strong>Thermodynamic Alert:</strong> ${metrics.hairpinWarning}
          </td>
        </tr>
      ` : ''}
    `;

    const comp = complementSequence(activeSeq);
    const dispSeq5 = activeSeq.substring(0, 24) + (activeSeq.length > 24 ? '...' : '');
    const dispComp3 = comp.substring(0, 24) + (comp.length > 24 ? '...' : '');
    const bondLines = Array.from({length: Math.min(activeSeq.length, 24)}).map(() => '|').join('') + (activeSeq.length > 24 ? '   ' : '');
    const tmVal = metrics.tm;

    customDiagramHtml = `
      <div style="margin-bottom: 24px;">
        <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.05em;">Hybridization & Thermodynamic Temperature</h3>
        <div style="background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; padding: 4px; font-family:monospace; font-size:11px; font-weight:bold;">
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="110" viewBox="0 0 600 110" style="display:block; max-width:100%;">
            <g transform="translate(480, 15)">
              <rect x="30" y="5" width="10" height="60" rx="5" fill="#cbd5e1" />
              <circle cx="35" cy="65" r="10" fill="#ef4444" />
              <rect x="32" y="${5 + (1 - Math.min(tmVal, 100)/100) * 55}" width="6" height="${(Math.min(tmVal, 100)/100) * 55}" fill="#ef4444" rx="2" />
              <text x="50" y="40" font-family="sans-serif" font-size="12" fill="#ef4444" font-weight="950">Tm: ${tmVal.toFixed(1)}&deg;C</text>
            </g>
            
            <text x="25" y="30" fill="#64748b" font-family="sans-serif">Primer (5' &rarr; 3'):</text>
            <text x="170" y="30" fill="#059669" letter-spacing="4">${dispSeq5}</text>
            <text x="170" y="50" fill="#94a3b8" letter-spacing="4">${bondLines}</text>
            <text x="25" y="70" fill="#64748b" font-family="sans-serif">Template (3' &rarr; 5'):</text>
            <text x="170" y="70" fill="#0f172a" letter-spacing="4">${dispComp3}</text>
          </svg>
        </div>
      </div>
    `;

  } else {
    // General fallback
    metricsTableHtml = `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px 0; font-size: 12px; font-weight: 600; color: #475569;">Sequence Length</td>
        <td style="padding: 10px 0; font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; text-align: right;">${activeSeq.length} bases</td>
      </tr>
    `;
  }

  const html = `
    <style>
      .print-container {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        padding: 40px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
        box-sizing: border-box;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      svg {
        max-width: 100% !important;
        height: auto !important;
        display: block;
      }
    </style>
    <div class="print-container">
          
          <!-- Report Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 20px; margin-bottom: 24px;">
            <div>
              <h1 style="font-size: 24px; font-weight: 950; color: #0f172a; margin: 0; letter-spacing: -0.03em; line-height: 1;">BIOCALC</h1>
              <p style="font-size: 9px; color: #64748b; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; margin: 5px 0 0 0;">
                Automated Bioinformatics Lab System
              </p>
            </div>
            <div style="text-align: right; font-size: 11px; color: #475569; font-family: monospace; line-height: 1.6;">
              <div><strong>REPORT ID:</strong> BC-${Math.random().toString(36).substring(2, 9).toUpperCase()}</div>
              <div><strong>DATE:</strong> ${now.toLocaleString()}</div>
              ${isDemoMode ? '<div><span style="background:#fee2e2; color:#ef4444; font-weight:bold; padding:2px 6px; border-radius:4px; font-size:9px;">DEMONSTRATION SAMPLE</span></div>' : ''}
            </div>
          </div>

          <!-- Document Title -->
          <div style="margin-bottom: 28px;">
            <div style="display: inline-block; background: #e6f4ea; color: #137333; font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 4px 8px; border-radius: 100px; margin-bottom: 8px; letter-spacing: 0.05em;">
              Quantitative Analytics Document
            </div>
            <h2 style="font-size: 18px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: -0.01em; margin: 0;">
              ${toolName} Lab Analysis
            </h2>
            <p style="font-size: 11px; color: #64748b; margin-top: 6px; line-height: 1.5; max-w: 680px;">
              This laboratory certificate validates structural parameters, base combinations, and estimated macromolecular metrics computed using standard biochemistry coefficients aligned with biochemically recognized salt indices and consensus weights.
            </p>
          </div>

          <!-- Dynamic Scientific Diagrams Section -->
          ${customDiagramHtml}

          <!-- Side-by-Side Results & Sequence layout -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 24px;">
            
            <!-- Left Panel: Computed Parameters -->
            <div>
              <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 12px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; letter-spacing: 0.05em;">
                Computed Molecular Metrics
              </h3>
              <table>
                <tbody>
                  ${metricsTableHtml}
                </tbody>
              </table>
            </div>

            <!-- Right Panel: Formatted Nucleic Sequence -->
            <div>
              <h3 style="font-size: 12px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 12px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; letter-spacing: 0.05em;">
                Analyzed Sequence
              </h3>
              <p style="font-size: 10px; color: #64748b; margin: 0 0 8px 0; font-family: sans-serif; font-weight: normal;">
                Exact sequence used for calculation:
              </p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; font-family: monospace; font-size: 11px; line-height: 1.6; max-height: 240px; overflow-y: auto; white-space: pre-wrap; word-break: break-all; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em;">${activeSeq}</div>
              <div style="font-size: 10px; font-family: monospace; color: #94a3b8; font-weight: bold; margin-top: 6px; text-align: right;">
                Total Length: ${activeSeq.length} bases
              </div>
            </div>

          </div>


          <!-- Report Footer -->
          <div style="border-top: 1px solid #e2e8f0; margin-top: 36px; padding-top: 16px; text-align: center; font-size: 9px; color: #94a3b8; line-height: 1.5;">
            Disclaimer: This document is computed client-side in browser memory. Estimates align with biochemically recognized salt indices and standard peptide constants. For research, academic, and laboratory instruction purposes only. Not for clinical diagnostic evaluations.
            <p style="margin-top: 4px; font-weight: bold; color: #64748b;">&copy; 2026 BioCalc Laboratory Systems. All rights reserved.</p>
          </div>

        </div>
  `;

  // Create an invisible outer wrapper positioned absolute and far off-screen so layout renders fully
  const wrapper = document.createElement('div');
  wrapper.style.position = 'absolute';
  wrapper.style.top = '-9999px';
  wrapper.style.left = '-9999px';
  wrapper.style.width = '794px';
  wrapper.style.zIndex = '-9999';
  wrapper.style.pointerEvents = 'none';

  // Create the actual container we will pass to html2canvas
  const tempDiv = document.createElement('div');
  tempDiv.style.width = '794px';
  tempDiv.style.background = '#ffffff';
  tempDiv.innerHTML = html;

  wrapper.appendChild(tempDiv);
  document.body.appendChild(wrapper);

  // Expose html2canvas globally
  (window as any).html2canvas = html2canvas;

  // Direct high-fidelity rendering to canvas first, avoiding jsPDF HTML layout engine bugs (such as text overlap)
  html2canvas(tempDiv, {
    scale: 2, // High DPI scaling for crisp readable text and SVG assets
    useCORS: true,
    allowTaint: true,
    logging: false,
    backgroundColor: '#ffffff'
  }).then((canvas) => {
    // Standard A4 dimensions in mm: 210 x 297 mm
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const imgWidth = 210; // Fits A4 width perfectly
    const pageHeight = 297; // Fits A4 height perfectly
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    let heightLeft = imgHeight;
    let position = 0;

    const imgData = canvas.toDataURL('image/png');
    
    // Add the first page
    doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    // Handle multi-page documents beautifully
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      doc.addPage();
      doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    doc.save(`biocalc-${toolId || 'lab'}-report.pdf`);
    
    // Clean up DOM wrapper safely
    if (document.body.contains(wrapper)) {
      document.body.removeChild(wrapper);
    }
  }).catch((err) => {
    console.error("BioCalc Report Generation Error:", err);
    // Cleanup if rendering failed
    if (document.body.contains(wrapper)) {
      document.body.removeChild(wrapper);
    }
  });

  return true;
}

