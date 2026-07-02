# 🧬 BioCalc

BioCalc is a professional, high-performance **Bioinformatics Toolkit Suite** designed for molecular biologists, geneticists, and researchers. Built with **React 18, Vite, Tailwind CSS, and TypeScript**, BioCalc provides exact calculations, sequence transformations, and translation utilities with a stunning, high-contrast user interface featuring customized dynamic visual indicators.

---

## ✨ Features Breakdown

BioCalc offers a comprehensive suite of **9 specialized molecular biology tools**, each designed with distinct, high-contrast, deep gradient card backgrounds, custom symbols, and focused interactive modules.

### 🧬 DNA Analysis & Sequence Tools
*   **DNA Molecular Weight Calculator (`dna-mw`)**
    *   Calculates exact molecular mass (in g/mol or Da) for single-stranded (ssDNA) and double-stranded (dsDNA) linear or circular fragments.
    *   Supports custom input of nucleotide sequence string or direct fragment length.
    *   *Visual Signature:* Deep Emerald gradient indicator.
*   **DNA Sequence Utilities (`dna-utils`)**
    *   Instantly generates the complementary sequence, reverse sequence, and reverse-complement orientation.
    *   Highlighting paired bases for clear visualization.
    *   *Visual Signature:* Deep Teal gradient indicator.
*   **DNA to RNA Transcription (`dna-rna`)**
    *   Simulates the in vivo transcription process, transcribing template or coding double-stranded DNA strands into single-stranded mRNA chains (converting Thymine `T` to Uracil `U`).
    *   *Visual Signature:* Deep Fuchsia gradient indicator.
*   **DNA to Protein Translation (`dna-protein`)**
    *   Translates nucleotide sequences into polypeptide amino acid single-letter or three-letter codes.
    *   Supports scanning across 3 distinct reading frames.
    *   *Visual Signature:* Deep Rose gradient indicator.
*   **Open Reading Frame (ORF) Finder (`orf-finder`)**
    *   Scans sequences to identify potential open reading frames beginning with start codons (usually `AUG`/`ATG`) and ending with termination codons (`TAA`, `TAG`, `TGA`).
    *   Displays start/stop index positions and translated protein lengths.
    *   *Visual Signature:* Deep Orange gradient indicator.
*   **PCR Primer Calculator (`primer-calc`)**
    *   Determines melting temperatures ($T_m$) using standard basic Wallace formula or salt-adjusted calculations.
    *   Reports primer length, GC percentage, and optimal annealing conditions for forward and reverse sequences.
    *   *Visual Signature:* Deep Violet gradient indicator.

### 🧪 RNA & Protein Utilities
*   **RNA Molecular Weight (`rna-mw`)**
    *   Calculates exact single-stranded RNA fragment molecular weight based on custom nucleotide chain sequences.
    *   *Visual Signature:* Deep Amber gradient indicator.
*   **Protein Molecular Weight (`protein-mw`)**
    *   Computes exact polypeptide chain mass based on standard monoisotopic or average amino acid weights.
    *   *Visual Signature:* Deep Purple gradient indicator.
*   **GC Content Calculator (`gc-content`)**
    *   Calculates the precise ratio of Guanine and Cytosine nucleotides.
    *   Features dynamic graphical layout ratios to analyze thermal stability and structural properties of nucleic acids.
    *   *Visual Signature:* Deep Lime gradient indicator.

---

## 🎨 Visual Identity & UI/UX Craftsmanship

*   **Distinct Dynamic Glowing Gradients**: Rather than boring solid colors, every single card features a beautifully customized, deep visual gradient matching the tool’s specific role. The gradients are enhanced for dark and light modes to be eye-catching yet highly readable.
*   **Organic Sage & Forest Obsidian Palette**: Styled with a bespoke slate palette mapped to organic sage mist (`#f3f7f4`) in light mode, transitioning into deep obsidian forest (`#0d1310`) and obsidian card wrappers in dark mode.
*   **Preserved Brand Elements**: Tool symbols and names retain their sharp, customized brand colors while card boundaries glow with deep accent-colored boundaries.
*   **Typography Pairings**: Uses **Inter** for clean UI labels, paired with **JetBrains Mono** for technical data, molecular weight figures, and sequence strings.

---

## 🚀 Getting Started

Follow these steps to set up and run BioCalc locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18 or higher is recommended) and `npm`.

### Installation
1. Clone the repository to your local machine:
   ```bash
   git clone <repository-url>
   cd biocalc
   ```

2. Install the necessary dependencies:
   ```bash
   npm install
   ```

### Development Server
To launch the application in development mode with hot-reloading:
```bash
npm run dev
```
The application will be accessible at `http://localhost:3000` (or the port specified in your console output).

### Production Build
To build a highly optimized version of the application for production:
```bash
npm run build
```
The output files will be created in the `dist/` directory, ready to be served by any static hosting service.

---

## 📂 Tech Stack

*   **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **Language**: [TypeScript](https://www.typescriptlang.org/) for compile-time safety and type enforcement
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **Animations**: [Framer Motion](https://www.framer.com/motion/) (`motion/react`)
*   **Icons**: [Lucide React](https://lucide.dev/)
