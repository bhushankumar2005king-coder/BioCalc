import { EducationalArticle } from '../types';

export const EDUCATIONAL_ARTICLES: EducationalArticle[] = [
  {
    id: 'what-is-dna',
    title: 'What is DNA?',
    category: 'Genetics & Molecular Biology',
    content: `
**Deoxyribonucleic Acid (DNA)** is the hereditary material in humans and almost all other organisms. Nearly every cell in a person's body has the same DNA.

### Structure of DNA
DNA is a double helix formed by base pairs attached to a sugar-phosphate backbone. Most DNA molecules consist of two biopolymer strands coiled around each other.
- **Nucleotides:** DNA is made up of molecules called nucleotides. Each nucleotide contains a phosphate group, a sugar group, and a nitrogen base.
- **The Four Bases:** The four types of nitrogen bases are:
  - **Adenine (A)**
  - **Thymine (T)**
  - **Guanine (G)**
  - **Cytosine (C)**

### Function
DNA contains the instructions needed for an organism to develop, survive, and reproduce. To carry out these functions, DNA sequences must be converted into messages that can be used to produce proteins, which are the complex molecules that do most of the work in our bodies.
    `
  },
  {
    id: 'what-is-rna',
    title: 'What is RNA?',
    category: 'Genetics & Molecular Biology',
    content: `
**Ribonucleic Acid (RNA)** is a polymeric molecule essential in various biological roles in coding, decoding, regulation, and expression of genes.

### Key Differences from DNA
While DNA is double-stranded and stable, RNA is usually single-stranded and highly dynamic.
- **Sugar:** RNA contains **ribose** sugar (DNA contains deoxyribose).
- **Base Difference:** RNA uses **Uracil (U)** instead of **Thymine (T)**. Uracil pairs with Adenine, just as Thymine does in DNA.
- **Strand Length:** RNA molecules are typically much shorter than genomic DNA molecules.

### Major Types of RNA
1. **messenger RNA (mRNA):** Carries genetic code from DNA in the nucleus to ribosomes in the cytoplasm for protein synthesis.
2. **transfer RNA (tRNA):** Delivers specific amino acids to the ribosome during translation.
3. **ribosomal RNA (rRNA):** Forms the core structural and catalytic framework of the ribosome.
    `
  },
  {
    id: 'what-is-protein',
    title: 'What is Protein?',
    category: 'Genetics & Molecular Biology',
    content: `
**Proteins** are large, complex molecules that play many critical roles in the body. They do most of the work in cells and are required for the structure, function, and regulation of the body's tissues and organs.

### Building Blocks: Amino Acids
Proteins are made up of hundreds or thousands of smaller units called **amino acids**, which are attached to one another in long chains. There are **20 standard amino acids** that can be combined to make a protein.

### The Genetic Code
The sequence of amino acids in a protein is determined by the sequence of nucleotides in the gene encoding it.
- **Codons:** A sequence of three nucleotides (a codon) specifies a single amino acid in the protein chain.
- **Folding:** The sequence of amino acids determines each protein's unique three-dimensional structure and its specific biological function.
    `
  },
  {
    id: 'molecular-weight-dalton',
    title: 'What is Molecular Weight & Dalton (Da)?',
    category: 'Biochemistry Basics',
    content: `
### Molecular Weight
**Molecular weight** (or molecular mass) is the mass of a given molecule, measured in **Daltons (Da)** or unified atomic mass units (u). It is calculated as the sum of the atomic masses of each constituent atom in the chemical formula.

### The Dalton (Da)
The **Dalton (Da)** is a standard unit of mass defined as exactly 1/12 of the mass of an unbound neutral atom of carbon-12 at rest and in its ground state.
- **1 Da** = 1 g/mol
- **1 kDa (kilodalton)** = 1,000 Da
- **1 MDa (megadalton)** = 1,000,000 Da

### Bioinformatics Relevance
- **DNA Base Weight:** The average molecular weight of a single DNA nucleotide in double-stranded DNA is approximately **660 Da** (or **330 Da** for single-stranded DNA).
- **Protein Weight:** The average weight of an amino acid residue is approximately **110 Da**. This is extremely useful for quick estimations of size from sequence length.
    `
  },
  {
    id: 'what-is-base-pair',
    title: 'What is a Base Pair (bp)?',
    category: 'Genetics & Molecular Biology',
    content: `
A **base pair (bp)** consists of two complementary nitrogenous bases on opposite strands of a DNA double helix, bound together by hydrogen bonds.

### Complementary Pairing Rules
Under standard conditions (Watson-Crick base pairing):
- **Adenine (A)** pairs with **Thymine (T)** via **two hydrogen bonds**.
- **Guanine (G)** pairs with **Cytosine (C)** via **three hydrogen bonds**.

### Implications for GC Content
Because G-C pairs are held together by three hydrogen bonds, they require more thermal energy to break apart than A-T pairs (which have two). Therefore, DNA fragments with higher **GC Content** have higher melting temperatures ($T_m$), making GC content a critical parameter in PCR primer design and thermodynamic modeling.
    `
  },
  {
    id: 'what-is-gc-content',
    title: 'What is GC Content?',
    category: 'Sequence Analysis',
    content: `
**GC content** is the percentage of nitrogenous bases in a DNA or RNA molecule that are either Guanine (G) or Cytosine (C).

### Formula
$$\\text{GC Content (\\%)} = \\frac{G + C}{A + T + G + C} \\times 100$$

### Biological Significance
- **Structural Stability:** High-GC regions are structurally more rigid and have higher melting temperatures ($T_m$).
- **Genomic Architecture:** In many eukaryotic genomes, GC-rich regions are correlated with high gene density, transcription starts, and CpG islands.
- **PCR Optimization:** PCR primers typically require $40\\% - 60\\%$ GC content for optimal binding specificity and melting kinetics.
    `
  },
  {
    id: 'what-is-fasta',
    title: 'What is the FASTA Format?',
    category: 'Bioinformatics Formats',
    content: `
The **FASTA format** is a text-based format for representing either nucleotide sequences or peptide (protein) sequences, in which nucleotides or amino acids are represented using single-letter codes.

### File Structure
- **Header Line:** Begins with a greater-than symbol (\`>\`), followed by a unique sequence identifier and optional descriptive metadata.
- **Sequence Lines:** The actual biological sequence, split across multiple lines, usually 60 to 80 characters wide.

### Example
\`\`\`text
>Sequence_001 | Homo sapiens insulin gene fragment
ATGCGTAGCTAGCTAGCTAGCTAGCTAG
CGATCGATCGATCGATCGATCGA
\`\`\`

Our BioCalc Pro tools automatically parse and strip FASTA headers and line breaks to perform flawless calculations on the pure sequence.
    `
  },
  {
    id: 'dna-sequencing-obtention',
    title: 'What is DNA Sequencing & How Do We Get It?',
    category: 'Biotechnology Methods',
    content: `
**DNA Sequencing** is the process of determining the precise order of nucleotides within a DNA molecule. It is the core enabling technology of genomics and personalized medicine.

### Primary Sequencing Methods
1. **Sanger Sequencing (First Generation):** Extremely accurate, handles single reads up to 1,000 bp. Ideal for confirming plasmid clones or PCR products.
2. **Next-Generation Sequencing (NGS - Illumina, etc.):** Massively parallel sequencing that produces billions of short reads (50-300 bp). Used for whole-genome sequencing, RNA-seq, and metagenomics.
3. **Long-Read Sequencing (Third Generation - PacBio, Oxford Nanopore):** Reads single molecules directly in real-time, producing extremely long reads (10k - 1M+ bp). Crucial for de novo assembly of repetitive genomic regions.

### How Scientists Obtain Sequences
- Researchers extract DNA from cells, prepare libraries (fragmentation, adapter ligation), amplify or load onto sequencing chips, and use optical/electronic detection to read base signals. The raw reads are then assembled and analyzed using bioinformatics algorithms.
    `
  },
  {
    id: 'sequence-manipulation-diffs',
    title: 'Reverse, Complement, and Reverse Complement',
    category: 'Sequence Analysis',
    content: `
When analyzing genetic sequences, understanding molecular orientation and complementation is essential.

### 1. Reverse Sequence
Reverses the physical order of the letters from end to start without changing their identity.
- **Example:** \`5'-ATGCGA-3'\` $\\rightarrow$ \`5'-AGCGTA-3'\`

### 2. Complement Sequence
Replaces each base with its Watson-Crick pairing partner. Keep in mind that anti-parallel orientation is not preserved in a simple complement.
- **Example:** \`5'-ATGCGA-3'\` $\\rightarrow$ \`5'-TACGCT-3'\` (Complementary bases)

### 3. Reverse Complement
Reverses the complementary sequence. This is the **actual biological sequence of the opposite strand** in the standard $5' \\rightarrow 3'$ orientation.
- **Example:** \`5'-ATGCGA-3'\` $\\rightarrow$ \`5'-TCGCAT-3'\`

### Applications
Reverse complements are vital for PCR primer design, sequencing read alignment, and identifying hybridization targets.
    `
  },
  {
    id: 'nucleotide-vs-amino-acid',
    title: 'Nucleotides vs. Amino Acids',
    category: 'Biochemistry Basics',
    content: `
Understanding the distinction between nucleotides and amino acids is central to molecular biology.

### Nucleotides (The Letters of the Code)
- **What they are:** Monomeric subunits of nucleic acids (DNA and RNA).
- **Structure:** Consists of a nitrogenous base, a pentose sugar, and a phosphate group.
- **Diversity:** Only 4 main types in DNA (A, T, G, C) and 4 in RNA (A, U, G, C).
- **Function:** Store genetic information, serve as energy carriers (ATP).

### Amino Acids (The Building Blocks of Action)
- **What they are:** Monomeric subunits of proteins.
- **Structure:** Consists of a central carbon, an amino group ($-NH_2$), a carboxyl group ($-COOH$), and a variable side chain ($R$-group).
- **Diversity:** 20 standard amino acids.
- **Function:** Form physical structures, catalyze biochemical reactions (enzymes), signal between cells, transport molecules.
    `
  }
];
