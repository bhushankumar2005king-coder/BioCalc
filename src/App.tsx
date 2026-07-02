import React, { useState, useEffect } from 'react';
import { 
  Search, Dna, Activity, Grid, Compass, ArrowRightLeft, BookOpen, 
  HelpCircle, Sparkles, ChevronRight, Moon, Sun, ArrowLeft, 
  Clock, Heart, Shield, Scale, Mail, Github, FileText, Info, Download, Printer,
  FlaskConical, BarChart2, Binary, Thermometer
} from 'lucide-react';
import { Tool, ToolId } from './types';
import { downloadTextFile, generateDynamicReport, printElement } from './utils/exportUtils';

// Import calculators
import DnaMolecularWeight from './components/DnaMolecularWeight';
import DnaUtilities from './components/DnaUtilities';
import DnaToRnaConverter from './components/DnaToRnaConverter';
import DnaToProteinTranslator from './components/DnaToProteinTranslator';
import RnaMolecularWeight from './components/RnaMolecularWeight';
import ProteinMolecularWeight from './components/ProteinMolecularWeight';
import GcContentAndBaseComp from './components/GcContentAndBaseComp';
import OrfFinder from './components/OrfFinder';
import PrimerCalculator from './components/PrimerCalculator';

const TOOLS: Tool[] = [
  { id: 'dna-mw', name: 'DNA Molecular Weight', description: 'Exact or fragment length molecular mass calculations for ssDNA & dsDNA', category: 'dna', popular: true },
  { id: 'dna-utils', name: 'DNA Sequence Utilities', description: 'Reverse, complementary pairing, and reverse complement orientations', category: 'utilities', popular: true },
  { id: 'dna-rna', name: 'DNA to RNA Transcription', description: 'Transcribe double-stranded DNA into single-stranded mRNA chains (T → U)', category: 'rna' },
  { id: 'dna-protein', name: 'DNA to Protein Translation', description: 'Translate nucleotide sequences into amino acid peptides across 3 reading frames', category: 'protein', popular: true },
  { id: 'rna-mw', name: 'RNA Molecular Weight', description: 'Calculate single-stranded RNA base weight and residue proportions', category: 'rna' },
  { id: 'protein-mw', name: 'Protein Weight & Composition', description: 'Macromolecular peptide weight and individual residue frequency breakdown', category: 'protein', popular: true },
  { id: 'gc-content', name: 'GC Content & Base Comp', description: 'Analyze percentage of G-C vs A-T pairs with interactive charts', category: 'utilities', popular: true },
  { id: 'orf-finder', name: 'Open Reading Frame Finder', description: 'Discover protein coding segments via forward-frame start and stop sites', category: 'utilities' },
  { id: 'primer-calc', name: 'Oligo & Primer Properties', description: 'Melting temperature, GC-stability, and self-complementarity indicators', category: 'utilities' }
];

export default function App() {
  const [activeToolId, setActiveToolId] = useState<ToolId | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'dna' | 'rna' | 'protein' | 'utilities'>('all');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    // Check if system preference is dark
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  const [recentlyUsed, setRecentlyUsed] = useState<ToolId[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('recent_tools');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const selectTool = (toolId: ToolId) => {
    setActiveToolId(toolId);
    setSearchQuery('');
    setPopupBlocked(false);
    
    // Add to recently used
    const updated = [toolId, ...recentlyUsed.filter((id) => id !== toolId)].slice(0, 4);
    setRecentlyUsed(updated);
    localStorage.setItem('recent_tools', JSON.stringify(updated));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadTxtReport = () => {
    const activeTool = TOOLS.find((t) => t.id === activeToolId);
    const toolName = activeTool ? activeTool.name : 'Unknown Tool';
    const reportContent = generateDynamicReport(toolName);
    const filename = `${activeToolId || 'biocalc'}-report.txt`;
    downloadTextFile(reportContent, filename);
  };

  const handleExportReport = () => {
    const activeTool = TOOLS.find((t) => t.id === activeToolId);
    const toolName = activeTool ? activeTool.name : 'Unknown Tool';
    setPopupBlocked(false);
    const success = printElement('active-tool-container', toolName, activeToolId || undefined);
    if (!success) {
      setPopupBlocked(true);
      // Fallback to standard print in current window
      window.print();
    }
  };

  // Filter tools based on category & search query
  const filteredTools = TOOLS.filter((tool) => {
    const matchesSearch = 
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getToolStyles = (id: string) => {
    switch (id) {
      case 'dna-mw':
        return {
          icon: <Dna className="w-5 h-5 text-emerald-500" />,
          hoverBorder: 'hover:border-emerald-500 dark:hover:border-emerald-400',
          hoverText: 'group-hover:text-emerald-500 dark:group-hover:text-emerald-400',
          bgHover: 'group-hover:bg-emerald-500/10',
          tagText: 'text-emerald-600 dark:text-emerald-400',
          tagBg: 'bg-emerald-50 dark:bg-emerald-950/20',
          launchText: 'text-emerald-600 dark:text-emerald-400',
          cardBg: 'bg-gradient-to-br from-emerald-100/90 via-emerald-50/40 to-white dark:from-emerald-900/40 dark:via-slate-900/95 dark:to-emerald-950/80',
          cardBorder: 'border-emerald-200/90 dark:border-emerald-800/40'
        };
      case 'dna-utils':
        return {
          icon: <Compass className="w-5 h-5 text-teal-500" />,
          hoverBorder: 'hover:border-teal-500 dark:hover:border-teal-400',
          hoverText: 'group-hover:text-teal-500 dark:group-hover:text-teal-400',
          bgHover: 'group-hover:bg-teal-500/10',
          tagText: 'text-teal-600 dark:text-teal-400',
          tagBg: 'bg-teal-50 dark:bg-teal-950/20',
          launchText: 'text-teal-600 dark:text-teal-400',
          cardBg: 'bg-gradient-to-br from-teal-100/90 via-teal-50/40 to-white dark:from-teal-900/40 dark:via-slate-900/95 dark:to-teal-950/80',
          cardBorder: 'border-teal-200/90 dark:border-teal-800/40'
        };
      case 'dna-rna':
        return {
          icon: <ArrowRightLeft className="w-5 h-5 text-fuchsia-500" />,
          hoverBorder: 'hover:border-fuchsia-500 dark:hover:border-fuchsia-400',
          hoverText: 'group-hover:text-fuchsia-500 dark:group-hover:text-fuchsia-400',
          bgHover: 'group-hover:bg-fuchsia-500/10',
          tagText: 'text-fuchsia-600 dark:text-fuchsia-400',
          tagBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/20',
          launchText: 'text-fuchsia-600 dark:text-fuchsia-400',
          cardBg: 'bg-gradient-to-br from-fuchsia-100/90 via-fuchsia-50/40 to-white dark:from-fuchsia-900/40 dark:via-slate-900/95 dark:to-fuchsia-950/80',
          cardBorder: 'border-fuchsia-200/90 dark:border-fuchsia-800/40'
        };
      case 'dna-protein':
        return {
          icon: <Grid className="w-5 h-5 text-rose-500" />,
          hoverBorder: 'hover:border-rose-500 dark:hover:border-rose-400',
          hoverText: 'group-hover:text-rose-500 dark:group-hover:text-rose-400',
          bgHover: 'group-hover:bg-rose-500/10',
          tagText: 'text-rose-600 dark:text-rose-400',
          tagBg: 'bg-rose-50 dark:bg-rose-950/20',
          launchText: 'text-rose-600 dark:text-rose-400',
          cardBg: 'bg-gradient-to-br from-rose-100/90 via-rose-50/40 to-white dark:from-rose-900/40 dark:via-slate-900/95 dark:to-rose-950/80',
          cardBorder: 'border-rose-200/90 dark:border-rose-800/40'
        };
      case 'rna-mw':
        return {
          icon: <FlaskConical className="w-5 h-5 text-amber-500" />,
          hoverBorder: 'hover:border-amber-500 dark:hover:border-amber-400',
          hoverText: 'group-hover:text-amber-500 dark:group-hover:text-amber-400',
          bgHover: 'group-hover:bg-amber-500/10',
          tagText: 'text-amber-600 dark:text-amber-400',
          tagBg: 'bg-amber-50 dark:bg-amber-950/20',
          launchText: 'text-amber-600 dark:text-amber-400',
          cardBg: 'bg-gradient-to-br from-amber-100/90 via-amber-50/40 to-white dark:from-amber-900/40 dark:via-slate-900/95 dark:to-amber-950/80',
          cardBorder: 'border-amber-200/90 dark:border-amber-800/40'
        };
      case 'protein-mw':
        return {
          icon: <Scale className="w-5 h-5 text-purple-500" />,
          hoverBorder: 'hover:border-purple-500 dark:hover:border-purple-400',
          hoverText: 'group-hover:text-purple-500 dark:group-hover:text-purple-400',
          bgHover: 'group-hover:bg-purple-500/10',
          tagText: 'text-purple-600 dark:text-purple-400',
          tagBg: 'bg-purple-50 dark:bg-purple-950/20',
          launchText: 'text-purple-600 dark:text-purple-400',
          cardBg: 'bg-gradient-to-br from-purple-100/90 via-purple-50/40 to-white dark:from-purple-900/40 dark:via-slate-900/95 dark:to-purple-950/80',
          cardBorder: 'border-purple-200/90 dark:border-purple-800/40'
        };
      case 'gc-content':
        return {
          icon: <BarChart2 className="w-5 h-5 text-lime-500" />,
          hoverBorder: 'hover:border-lime-500 dark:hover:border-lime-400',
          hoverText: 'group-hover:text-lime-500 dark:group-hover:text-lime-400',
          bgHover: 'group-hover:bg-lime-500/10',
          tagText: 'text-lime-600 dark:text-lime-400',
          tagBg: 'bg-lime-50 dark:bg-lime-950/20',
          launchText: 'text-lime-600 dark:text-lime-400',
          cardBg: 'bg-gradient-to-br from-lime-100/90 via-lime-50/40 to-white dark:from-lime-900/40 dark:via-slate-900/95 dark:to-lime-950/80',
          cardBorder: 'border-lime-200/90 dark:border-lime-800/40'
        };
      case 'orf-finder':
        return {
          icon: <Binary className="w-5 h-5 text-orange-500" />,
          hoverBorder: 'hover:border-orange-500 dark:hover:border-orange-400',
          hoverText: 'group-hover:text-orange-500 dark:group-hover:text-orange-400',
          bgHover: 'group-hover:bg-orange-500/10',
          tagText: 'text-orange-600 dark:text-orange-400',
          tagBg: 'bg-orange-50 dark:bg-orange-950/20',
          launchText: 'text-orange-600 dark:text-orange-400',
          cardBg: 'bg-gradient-to-br from-orange-100/90 via-orange-50/40 to-white dark:from-orange-900/40 dark:via-slate-900/95 dark:to-orange-950/80',
          cardBorder: 'border-orange-200/90 dark:border-orange-800/40'
        };
      case 'primer-calc':
        return {
          icon: <Thermometer className="w-5 h-5 text-violet-500" />,
          hoverBorder: 'hover:border-violet-500 dark:hover:border-violet-400',
          hoverText: 'group-hover:text-violet-500 dark:group-hover:text-violet-400',
          bgHover: 'group-hover:bg-violet-500/10',
          tagText: 'text-violet-600 dark:text-violet-400',
          tagBg: 'bg-violet-50 dark:bg-violet-950/20',
          launchText: 'text-violet-600 dark:text-violet-400',
          cardBg: 'bg-gradient-to-br from-violet-100/90 via-violet-50/40 to-white dark:from-violet-900/40 dark:via-slate-900/95 dark:to-violet-950/80',
          cardBorder: 'border-violet-200/90 dark:border-violet-800/40'
        };
      default:
        return {
          icon: <BookOpen className="w-5 h-5 text-slate-500" />,
          hoverBorder: 'hover:border-slate-500',
          hoverText: 'group-hover:text-slate-500',
          bgHover: 'group-hover:bg-slate-500/10',
          tagText: 'text-slate-600',
          tagBg: 'bg-slate-50',
          launchText: 'text-slate-600',
          cardBg: 'bg-white dark:bg-slate-900',
          cardBorder: 'border-slate-200 dark:border-slate-850'
        };
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'dna': return 'DNA Tools';
      case 'rna': return 'RNA Tools';
      case 'protein': return 'Protein Tools';
      case 'utilities': return 'Sequence Utilities';
      default: return 'Educational Tools';
    }
  };

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'dna-mw': return <DnaMolecularWeight />;
      case 'dna-utils': return <DnaUtilities />;
      case 'dna-rna': return <DnaToRnaConverter />;
      case 'dna-protein': return <DnaToProteinTranslator />;
      case 'rna-mw': return <RnaMolecularWeight />;
      case 'protein-mw': return <ProteinMolecularWeight />;
      case 'gc-content': return <GcContentAndBaseComp />;
      case 'orf-finder': return <OrfFinder />;
      case 'primer-calc': return <PrimerCalculator />;
      default: return null;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors flex flex-col font-sans">
        
        {/* TOP NAVBAR */}
        <header id="app-header" className="relative z-30 bg-white/90 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200/60 dark:border-slate-850 transition-colors shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
            
            {/* Logo */}
            <div 
              onClick={() => setActiveToolId(null)} 
              className="flex items-center gap-2.5 cursor-pointer select-none group"
            >
              <div className="bg-purple-500/10 dark:bg-purple-500/20 p-2 rounded-xl group-hover:scale-105 transition-transform">
                <Dna className="w-6 h-6 text-purple-500 animate-pulse" />
              </div>
              <div className="flex flex-col items-start gap-1">
                <h1 className="font-extrabold text-sm tracking-tight text-purple-600 dark:text-purple-400 px-2.5 py-0.5 border border-purple-200 dark:border-purple-500/30 rounded-lg bg-purple-50 dark:bg-purple-500/10 flex items-center gap-1.5">
                  BioCalc
                </h1>
                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 ml-0.5">
                  Molecular Biology Calculator
                </p>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
              >
                {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
              </button>
              
              {activeToolId && (
                <button
                  onClick={() => setActiveToolId(null)}
                  className="hidden sm:flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg transition-colors border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-sm"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
                </button>
              )}
            </div>
          </div>
        </header>

        {/* MAIN BODY CONTAINER */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {activeToolId ? (
            
            // TOOL VIEW (Active Calculator Screen)
            <div className="space-y-6">
              {popupBlocked && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5 shadow-sm print:hidden">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <div>
                    <span className="font-bold">Printing fallback active:</span> Since your browser blocked the print pop-up window, we triggered standard printing. For a perfectly formatted standalone report page with charts, please <span className="font-semibold underline">allow pop-ups</span> for this site or open the application in a <span className="font-semibold underline">new tab</span>.
                  </div>
                </div>
              )}

              {/* Calculator Panel */}
              <div id="active-tool-container" className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 rounded-2xl p-6 md:p-8 shadow-sm print:border-none print:shadow-none print:p-0">
                
                {/* PRINT-ONLY LAB REPORT HEADER */}
                <div className="hidden print:block border-b-2 border-slate-300 pb-5 mb-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h1 className="text-2xl font-black text-slate-950 tracking-tight">BIOCALC</h1>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                        Automated Bioinformatics Lab System
                      </p>
                    </div>
                    <div className="text-right text-[11px] text-slate-700 space-y-0.5 font-semibold font-mono">
                      <div><span className="text-slate-500 font-bold">REPORT ID:</span> BC-{Math.random().toString(36).substring(2, 9).toUpperCase()}</div>
                      <div><span className="text-slate-500 font-bold">DATE:</span> {new Date().toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200">
                    <h2 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                      {TOOLS.find((t) => t.id === activeToolId)?.name} Lab Analysis Report
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      This document details bioinformatics parameters computed instantly via the BioCalc offline-first biochemical mathematical engine.
                    </p>
                  </div>
                </div>

                {renderActiveTool()}

                {/* PRINT-ONLY LAB REPORT FOOTER */}
                <div className="hidden print:block border-t border-slate-200 mt-8 pt-4 text-center">
                  <p className="text-[9px] text-slate-400 leading-normal max-w-2xl mx-auto">
                    Disclaimer: This report was compiled using client-side mathematical computations. Consensus biological estimates are aligned with biochemically recognized salt indices and consensus weights. For laboratory and academic research only.
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 mt-2">
                    © 2026 BioCalc. All rights reserved.
                  </p>
                </div>
              </div>

              {/* Back & Export Bar - Placed at the bottom */}
              <div className="space-y-4 pt-4 print:hidden">
                {/* Export Report Actions (Above the line) */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">
                    Analysis Report:
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleDownloadTxtReport}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all shadow-sm cursor-pointer dark:bg-purple-500 dark:hover:bg-purple-600"
                      title="Download Plain-Text Lab Report"
                    >
                      <FileText className="w-3.5 h-3.5" /> Export Text
                    </button>
                    <button
                      onClick={handleExportReport}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-all shadow-sm cursor-pointer dark:bg-amber-500 dark:hover:bg-amber-600"
                      title="Export or download standard lab report as PDF with charts"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Report
                    </button>
                  </div>
                </div>

                {/* Dividing Line */}
                <div className="border-t border-slate-200/60 dark:border-slate-850" />

                {/* Back button (Below the line) */}
                <div className="flex justify-start pt-1">
                  <button
                    onClick={() => setActiveToolId(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 transition-colors uppercase tracking-wider"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to Hub
                  </button>
                </div>
              </div>
            </div>

          ) : (
            
            // HOMEPAGE VIEW (Full Dashboard)
            <div className="space-y-10">
              
              {/* LARGE HERO SECTION */}
              <section className="text-center max-w-3xl mx-auto py-6 space-y-6">


                <div className="space-y-5">
                  <div className="inline-block px-8 py-4 bg-gradient-to-r from-amber-500/5 via-red-500/5 to-purple-600/5 dark:from-amber-500/10 dark:via-red-500/10 dark:to-purple-600/10 border border-red-500/30 dark:border-red-400/40 rounded-2xl shadow-sm hover:shadow-md hover:border-red-500/50 transition-all">
                    <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-red-500 to-purple-600">
                      BioCalc
                    </h2>
                  </div>
                  <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
                    A modern, responsive, fast, and scientifically accurate bioinformatics toolkit. Perform DNA, RNA, and protein mass estimations, transcription, translation, and thermodynamic primer metrics entirely locally in the browser.
                  </p>
                </div>

                {/* Search & Hero Input */}
                <div className="relative max-w-lg mx-auto">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search tools (e.g. molecular weight, translation, primer)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 dark:text-slate-100 text-sm shadow-sm"
                  />
                </div>


              </section>

              {/* RECENTLY USED TOOLS */}
              {recentlyUsed.length > 0 && !searchQuery && (
                <section className="space-y-3.5">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-purple-500" />
                    Recently Used Utilities
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {recentlyUsed.map((id) => {
                      const tool = TOOLS.find((t) => t.id === id);
                      if (!tool) return null;
                      const styles = getToolStyles(tool.id);
                      return (
                        <div
                          key={id}
                          onClick={() => selectTool(id)}
                          className={`p-4 ${styles.cardBg} border ${styles.cardBorder} ${styles.hoverBorder} rounded-xl cursor-pointer transition-all flex items-center justify-between group shadow-sm`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 bg-slate-50 dark:bg-slate-950 rounded-lg ${styles.bgHover} transition-colors`}>
                              {styles.icon}
                            </div>
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              {tool.name}
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-slate-400 ${styles.hoverText} transition-colors`} />
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* POPULAR & FEATURED TOOLS */}
              {!searchQuery && (
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    Popular & Featured Tools
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {TOOLS.filter(t => t.popular).slice(0, 3).map((tool) => {
                      const styles = getToolStyles(tool.id);
                      return (
                        <div
                          key={tool.id}
                          onClick={() => selectTool(tool.id)}
                          className={`${styles.cardBg} border ${styles.cardBorder} ${styles.hoverBorder} rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between group shadow-sm`}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <div className={`p-2 bg-slate-50 dark:bg-slate-950 rounded-xl ${styles.bgHover} transition-colors`}>
                                {styles.icon}
                              </div>
                              <span className={`text-[9px] font-bold uppercase tracking-wider ${styles.tagText} ${styles.tagBg} px-2 py-0.5 rounded`}>
                                {getCategoryLabel(tool.category)}
                              </span>
                            </div>
                            <h4 className={`text-sm font-bold text-slate-800 dark:text-white mt-2 ${styles.hoverText} transition-colors`}>
                              {tool.name}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                              {tool.description}
                            </p>
                          </div>
                          <span className={`text-[11px] font-semibold ${styles.launchText} mt-4 flex items-center gap-0.5 self-start`}>
                            Launch Calculator <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* CATEGORY SWITCHER & SUITE BROWSER */}
              <section className="space-y-5">
                <div className="border-b border-slate-200/60 dark:border-slate-850 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    Browse Toolkit Suite
                  </h3>
                  
                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: 'All Tools' },
                      { id: 'dna', label: 'DNA Tools' },
                      { id: 'rna', label: 'RNA Tools' },
                      { id: 'protein', label: 'Protein Tools' },
                      { id: 'utilities', label: 'Utilities' }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id as any)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                          activeCategory === cat.id
                            ? 'bg-purple-600 text-white shadow-sm dark:bg-purple-500'
                            : 'bg-white dark:bg-slate-900 text-slate-650 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tools Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredTools.map((tool) => {
                    const styles = getToolStyles(tool.id);
                    return (
                      <div
                        key={tool.id}
                        onClick={() => selectTool(tool.id)}
                        className={`${styles.cardBg} border ${styles.cardBorder} ${styles.hoverBorder} rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between group shadow-sm`}
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div className={`p-2.5 bg-zinc-50 dark:bg-[#070514] rounded-xl ${styles.bgHover} transition-colors`}>
                              {styles.icon}
                            </div>
                            <span className={`text-[9px] font-bold uppercase tracking-wider ${styles.tagText} ${styles.tagBg} px-2 py-0.5 rounded`}>
                              {getCategoryLabel(tool.category)}
                            </span>
                          </div>
                          <div>
                            <h4 className={`text-xs font-bold text-zinc-800 dark:text-white ${styles.hoverText} transition-colors`}>
                              {tool.name}
                            </h4>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-normal">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[11px] font-semibold text-zinc-500 ${styles.hoverText} mt-4 flex items-center gap-0.5 self-start transition-colors`}>
                          Open <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    );
                  })}

                  {filteredTools.length === 0 && (
                    <div className="p-12 text-center border border-dashed border-zinc-200 dark:border-[#1a1444] rounded-2xl col-span-full">
                      <Search className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                      <p className="text-zinc-650 dark:text-zinc-450 font-medium">No tools match your criteria.</p>
                      <p className="text-zinc-400 dark:text-zinc-500 text-xs mt-1">Try expanding your search query or choosing another category.</p>
                    </div>
                  )}
                </div>
              </section>


            </div>
          )}
        </main>

      </div>
    </div>
  );
}
