import { AMINO_ACID_MAP } from '../data/aminoAcids';
import { ORFResult } from '../types';

/**
 * Strips FASTA headers, spaces, tabs, newlines, and non-letters to clean sequences.
 */
export function cleanSequence(seq: string): string {
  let cleaned = seq.trim();
  // Remove FASTA headers
  if (cleaned.startsWith('>')) {
    const lines = cleaned.split('\n');
    cleaned = lines.slice(1).join('');
  }
  // Remove spaces, tabs, line breaks, numbers
  return cleaned.replace(/[\s\d\r\n\t]/g, '').toUpperCase();
}

/**
 * Validates a sequence based on allowed characters.
 * Returns { valid: boolean, invalidChars: string[], hasAmbiguity: boolean }
 */
export function validateDna(seq: string) {
  const clean = cleanSequence(seq);
  const invalidChars: string[] = [];
  let hasAmbiguity = false;
  
  const standard = new Set(['A', 'T', 'G', 'C']);
  const ambiguous = new Set(['N', 'R', 'Y', 'K', 'M', 'S', 'W', 'B', 'D', 'H', 'V']);

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (standard.has(char)) {
      continue;
    } else if (ambiguous.has(char)) {
      hasAmbiguity = true;
    } else {
      if (!invalidChars.includes(char)) {
        invalidChars.push(char);
      }
    }
  }

  return {
    valid: invalidChars.length === 0,
    invalidChars,
    hasAmbiguity,
    cleaned: clean
  };
}

/**
 * Validates RNA sequence.
 */
export function validateRna(seq: string) {
  const clean = cleanSequence(seq);
  const invalidChars: string[] = [];
  const standard = new Set(['A', 'U', 'G', 'C']);
  const ambiguous = new Set(['N', 'R', 'Y', 'K', 'M', 'S', 'W', 'B', 'D', 'H', 'V']);
  let hasAmbiguity = false;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (standard.has(char)) {
      continue;
    } else if (ambiguous.has(char)) {
      hasAmbiguity = true;
    } else {
      if (!invalidChars.includes(char)) {
        invalidChars.push(char);
      }
    }
  }

  return {
    valid: invalidChars.length === 0,
    invalidChars,
    hasAmbiguity,
    cleaned: clean
  };
}

/**
 * Validates protein sequence.
 */
export function validateProtein(seq: string) {
  const clean = cleanSequence(seq);
  const invalidChars: string[] = [];
  
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (!AMINO_ACID_MAP.has(char)) {
      if (!invalidChars.includes(char)) {
        invalidChars.push(char);
      }
    }
  }

  return {
    valid: invalidChars.length === 0,
    invalidChars,
    cleaned: clean
  };
}

/**
 * Calculates DNA Molecular weight.
 */
export function calculateDnaMw(seq: string, isDoubleStranded: boolean): number {
  const clean = cleanSequence(seq);
  if (clean.length === 0) return 0;

  // Let's count standard and ambiguous.
  // Standard free hydroxyl weights:
  // dA = 313.21, dT = 304.2, dG = 329.21, dC = 289.18
  // dsDNA bp average weight ~ 617.97 per bp.
  let a = 0, t = 0, g = 0, c = 0, ambiguousCount = 0;
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (char === 'A') a++;
    else if (char === 'T') t++;
    else if (char === 'G') g++;
    else if (char === 'C') c++;
    else ambiguousCount++;
  }

  // Distribute ambiguous codes logically to average weight
  // For ssDNA, average nucleotide weight is ~ 309.1 Da
  const avgNucWeight = 309.1;

  if (isDoubleStranded) {
    // dsDNA: (A+T)*607.4 + (G+C)*618.4 + 36.04 (free hydroxyl ends)
    const knownMw = (a + t) * 607.4 + (g + c) * 618.4;
    const ambMw = ambiguousCount * 612.9; // average of 607.4 and 618.4
    return knownMw + ambMw + 36.04;
  } else {
    // ssDNA: A*313.21 + T*304.2 + G*329.21 + C*289.18 + 18.02 (free hydroxyl ends)
    const knownMw = a * 313.21 + t * 304.2 + g * 329.21 + c * 289.18;
    const ambMw = ambiguousCount * avgNucWeight;
    return knownMw + ambMw + 18.02;
  }
}

/**
 * Estimates DNA MW from Fragment Length in base pairs
 */
export function estimateDnaMwFromLength(lengthBp: number, isDoubleStranded: boolean): number {
  if (lengthBp <= 0) return 0;
  if (isDoubleStranded) {
    // average of 660 Da per bp
    return lengthBp * 660;
  } else {
    // average of 330 Da per nucleotide
    return lengthBp * 330;
  }
}

/**
 * DNA Utilities: Reverse, Complement, Reverse Complement
 */
export function reverseSequence(seq: string): string {
  return seq.split('').reverse().join('');
}

export function complementSequence(seq: string): string {
  const complementMap: Record<string, string> = {
    A: 'T', T: 'A', G: 'C', C: 'G',
    U: 'A',
    N: 'N', R: 'Y', Y: 'R', K: 'M', M: 'K',
    S: 'S', W: 'W', B: 'V', D: 'H', H: 'D', V: 'B'
  };
  return seq
    .split('')
    .map((char) => complementMap[char] || char)
    .join('');
}

export function reverseComplementSequence(seq: string): string {
  return reverseSequence(complementSequence(seq));
}

/**
 * DNA to RNA Converter (T -> U)
 */
export function dnaToRna(seq: string): string {
  return seq.replace(/T/g, 'U');
}

/**
 * DNA/RNA codon table for translation
 */
export const CODON_TABLE: Record<string, { aa: string; name: string; three: string }> = {
  TTT: { aa: 'F', name: 'Phenylalanine', three: 'Phe' },
  TTC: { aa: 'F', name: 'Phenylalanine', three: 'Phe' },
  TTA: { aa: 'L', name: 'Leucine', three: 'Leu' },
  TTG: { aa: 'L', name: 'Leucine', three: 'Leu' },
  CTT: { aa: 'L', name: 'Leucine', three: 'Leu' },
  CTC: { aa: 'L', name: 'Leucine', three: 'Leu' },
  CTA: { aa: 'L', name: 'Leucine', three: 'Leu' },
  CTG: { aa: 'L', name: 'Leucine', three: 'Leu' },
  ATT: { aa: 'I', name: 'Isoleucine', three: 'Ile' },
  ATC: { aa: 'I', name: 'Isoleucine', three: 'Ile' },
  ATA: { aa: 'I', name: 'Isoleucine', three: 'Ile' },
  ATG: { aa: 'M', name: 'Methionine (Start)', three: 'Met' },
  GTT: { aa: 'V', name: 'Valine', three: 'Val' },
  GTC: { aa: 'V', name: 'Valine', three: 'Val' },
  GTA: { aa: 'V', name: 'Valine', three: 'Val' },
  GTG: { aa: 'V', name: 'Valine', three: 'Val' },
  TCT: { aa: 'S', name: 'Serine', three: 'Ser' },
  TCC: { aa: 'S', name: 'Serine', three: 'Ser' },
  TCA: { aa: 'S', name: 'Serine', three: 'Ser' },
  TCG: { aa: 'S', name: 'Serine', three: 'Ser' },
  CCT: { aa: 'P', name: 'Proline', three: 'Pro' },
  CCC: { aa: 'P', name: 'Proline', three: 'Pro' },
  CCA: { aa: 'P', name: 'Proline', three: 'Pro' },
  CCG: { aa: 'P', name: 'Proline', three: 'Pro' },
  ACT: { aa: 'T', name: 'Threonine', three: 'Thr' },
  ACC: { aa: 'T', name: 'Threonine', three: 'Thr' },
  ACA: { aa: 'T', name: 'Threonine', three: 'Thr' },
  ACG: { aa: 'T', name: 'Threonine', three: 'Thr' },
  GCT: { aa: 'A', name: 'Alanine', three: 'Ala' },
  GCC: { aa: 'A', name: 'Alanine', three: 'Ala' },
  GCA: { aa: 'A', name: 'Alanine', three: 'Ala' },
  GCG: { aa: 'A', name: 'Alanine', three: 'Ala' },
  TAT: { aa: 'Y', name: 'Tyrosine', three: 'Tyr' },
  TAC: { aa: 'Y', name: 'Tyrosine', three: 'Tyr' },
  TAA: { aa: '*', name: 'Stop', three: 'Stop' },
  TAG: { aa: '*', name: 'Stop', three: 'Stop' },
  CAT: { aa: 'H', name: 'Histidine', three: 'His' },
  CAC: { aa: 'H', name: 'Histidine', three: 'His' },
  CAA: { aa: 'Q', name: 'Glutamine', three: 'Gln' },
  CAG: { aa: 'Q', name: 'Glutamine', three: 'Gln' },
  AAT: { aa: 'N', name: 'Asparagine', three: 'Asn' },
  AAC: { aa: 'N', name: 'Asparagine', three: 'Asn' },
  AAA: { aa: 'K', name: 'Lysine', three: 'Lys' },
  AAG: { aa: 'K', name: 'Lysine', three: 'Lys' },
  GAT: { aa: 'D', name: 'Aspartate', three: 'Asp' },
  GAC: { aa: 'D', name: 'Aspartate', three: 'Asp' },
  GAA: { aa: 'E', name: 'Glutamate', three: 'Glu' },
  GAG: { aa: 'E', name: 'Glutamate', three: 'Glu' },
  TGT: { aa: 'C', name: 'Cysteine', three: 'Cys' },
  TGC: { aa: 'C', name: 'Cysteine', three: 'Cys' },
  TGA: { aa: '*', name: 'Stop', three: 'Stop' },
  TGG: { aa: 'W', name: 'Tryptophan', three: 'Trp' },
  CGT: { aa: 'R', name: 'Arginine', three: 'Arg' },
  CGC: { aa: 'R', name: 'Arginine', three: 'Arg' },
  CGA: { aa: 'R', name: 'Arginine', three: 'Arg' },
  CGG: { aa: 'R', name: 'Arginine', three: 'Arg' },
  AGT: { aa: 'S', name: 'Serine', three: 'Ser' },
  AGC: { aa: 'S', name: 'Serine', three: 'Ser' },
  AGA: { aa: 'R', name: 'Arginine', three: 'Arg' },
  AGG: { aa: 'R', name: 'Arginine', three: 'Arg' },
  GGT: { aa: 'G', name: 'Glycine', three: 'Gly' },
  GGC: { aa: 'G', name: 'Glycine', three: 'Gly' },
  GGA: { aa: 'G', name: 'Glycine', three: 'Gly' },
  GGG: { aa: 'G', name: 'Glycine', three: 'Gly' }
};

/**
 * Translates DNA sequence to amino acids based on reading frame (1, 2, or 3)
 * Frame 1 starts at index 0, frame 2 at 1, frame 3 at 2.
 */
export function translateDna(dnaSeq: string, frame: number): {
  protein: string;
  elements: { aa: string; isStart: boolean; isStop: boolean; codon: string }[];
} {
  const clean = cleanSequence(dnaSeq).replace(/U/g, 'T'); // handle RNA inputs too
  const offset = frame - 1;
  const elements: { aa: string; isStart: boolean; isStop: boolean; codon: string }[] = [];
  let protein = '';

  for (let i = offset; i + 2 < clean.length; i += 3) {
    const codon = clean.substring(i, i + 3);
    const translation = CODON_TABLE[codon];
    const aa = translation ? translation.aa : 'X';
    const isStart = codon === 'ATG';
    const isStop = aa === '*';
    elements.push({ aa, isStart, isStop, codon });
    protein += aa;
  }

  return { protein, elements };
}

/**
 * Calculates RNA molecular weight.
 * Formula: ssRNA (free hydroxyl ends) = A*329.2 + U*306.2 + G*345.2 + C*305.2 + 18.02
 */
export function calculateRnaMw(seq: string): number {
  const clean = cleanSequence(seq);
  if (clean.length === 0) return 0;

  let a = 0, u = 0, g = 0, c = 0, ambiguous = 0;
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (char === 'A') a++;
    else if (char === 'U') u++;
    else if (char === 'G') g++;
    else if (char === 'C') c++;
    else ambiguous++;
  }

  const avgWeight = 321.4; // Average single-stranded RNA base weight
  const knownMw = a * 329.2 + u * 306.2 + g * 345.2 + c * 305.2;
  const ambMw = ambiguous * avgWeight;

  return knownMw + ambMw + 18.02;
}

/**
 * Calculates Protein molecular weight.
 * Formula: sum of free amino acids weights - (18.015 * (Length - 1))
 */
export function calculateProteinMw(seq: string): number {
  const clean = cleanSequence(seq);
  if (clean.length === 0) return 0;

  let totalWeight = 0;
  let validCount = 0;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const aa = AMINO_ACID_MAP.get(char);
    if (aa) {
      totalWeight += aa.weight;
      validCount++;
    } else {
      // average amino acid weight is ~ 128 Da free form
      totalWeight += 128.0;
      validCount++;
    }
  }

  if (validCount === 0) return 0;
  // Subtract water molecule for each peptide bond
  return totalWeight - 18.015 * (validCount - 1);
}

/**
 * Helper to calculate extinction coefficient.
 * Estimated extinction coefficient at 260nm for ssDNA:
 * A: 15400, C: 7400, G: 11500, T: 8700 L/(mol*cm)
 * dsDNA: (A+T)*12000 + (G+C)*12000 roughly or based on nearest neighbor.
 * Let's provide a reliable standard estimation:
 * ssDNA: A * 15400 + T * 8700 + G * 11500 + C * 7400
 */
export function estimateExtinctionCoefficient(seq: string, isDoubleStranded: boolean): number {
  const clean = cleanSequence(seq);
  let a = 0, t = 0, g = 0, c = 0;
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (char === 'A') a++;
    else if (char === 'T' || char === 'U') t++;
    else if (char === 'G') g++;
    else if (char === 'C') c++;
  }

  if (isDoubleStranded) {
    // For dsDNA, a common rule of thumb is 13200 * (A+T) + 14800 * (G+C)
    return (a + t) * 13200 + (g + c) * 14800;
  } else {
    return a * 15400 + t * 8700 + g * 11500 + c * 7400;
  }
}

/**
 * Finds Open Reading Frames (ORFs)
 * An ORF is a continuous stretch of codons starting with a Start codon (ATG)
 * and ending with a Stop codon (TAA, TAG, TGA) in the same frame.
 * Minimum size of ORF is typically 30 bp (10 AA) or larger. Let's make it customizable or 30 bp.
 */
export function findOrfs(dnaSeq: string, minLengthBp: number = 30): ORFResult[] {
  const clean = cleanSequence(dnaSeq).replace(/U/g, 'T');
  const results: ORFResult[] = [];

  // Search frames 1, 2, 3
  for (let frame = 1; frame <= 3; frame++) {
    const offset = frame - 1;
    let inOrf = false;
    let orfStartIndex = -1;
    let currentCodons: string[] = [];

    for (let i = offset; i + 2 < clean.length; i += 3) {
      const codon = clean.substring(i, i + 3);
      
      if (!inOrf) {
        if (codon === 'ATG') {
          inOrf = true;
          orfStartIndex = i;
          currentCodons = [codon];
        }
      } else {
        currentCodons.push(codon);
        const translation = CODON_TABLE[codon];
        if (translation && translation.aa === '*') {
          // Stop codon found! Record ORF
          const orfSeq = clean.substring(orfStartIndex, i + 3);
          const bpLength = orfSeq.length;
          
          if (bpLength >= minLengthBp) {
            // Translate the orf
            const peptide = currentCodons
              .map((c) => CODON_TABLE[c]?.aa || 'X')
              .join('');

            results.push({
              frame,
              start: orfStartIndex + 1, // 1-based index
              end: i + 3,
              length: bpLength,
              proteinLength: peptide.length,
              sequence: orfSeq,
              protein: peptide
            });
          }
          inOrf = false;
          orfStartIndex = -1;
          currentCodons = [];
        }
      }
    }
  }

  // Sort ORFs by length descending, then by start position
  return results.sort((a, b) => b.length - a.length || a.start - b.start);
}

/**
 * Calculates Primer details: GC, Tm, MW, Hairpin warning.
 * Wallace Tm = 2*(A+T) + 4*(G+C)
 * Salt adjusted Tm = 64.9 + 41*(G+C - 16.4) / Length
 */
export interface PrimerMetrics {
  length: number;
  gcContent: number;
  tm: number;
  mw: number;
  hairpinWarning: string | null;
}

export function calculatePrimerMetrics(primer: string): PrimerMetrics {
  const clean = cleanSequence(primer);
  const length = clean.length;
  if (length === 0) {
    return { length: 0, gcContent: 0, tm: 0, mw: 0, hairpinWarning: null };
  }

  let a = 0, t = 0, g = 0, c = 0;
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (char === 'A') a++;
    else if (char === 'T' || char === 'U') t++;
    else if (char === 'G') g++;
    else if (char === 'C') c++;
  }

  const gcCount = g + c;
  const gcContent = length > 0 ? (gcCount / length) * 100 : 0;

  // Tm calculation
  let tm = 0;
  if (length > 0) {
    if (length < 14) {
      tm = 2 * (a + t) + 4 * gcCount;
    } else {
      tm = 64.9 + 41 * (gcCount - 16.4) / length;
    }
  }

  // Single stranded primer molecular weight
  const mw = calculateDnaMw(clean, false);

  // Hairpin / Self-complementarity check
  // Check for self-complementarity of 4bp or more at the ends
  // Or check if reverse complement matches itself anywhere with an offset
  let hairpinWarning: string | null = null;
  
  // High GC Run Check
  if (/([GC]){4,}/.test(clean)) {
    hairpinWarning = 'High GC-stretch detected (4+ consecutive G/C). This may cause high stability self-structures or mispriming.';
  } else {
    // Simple hairpin self complementarity: check if the ending is complementary to the start
    const minDimerLength = 4;
    let foundDimer = false;
    for (let len = minDimerLength; len <= Math.floor(length / 2); len++) {
      const startSub = clean.substring(0, len);
      const revCompStart = reverseComplementSequence(startSub);
      const endSub = clean.substring(length - len);
      if (endSub === revCompStart) {
        foundDimer = true;
        break;
      }
    }
    if (foundDimer) {
      hairpinWarning = 'Potential hairpin loop / self-dimerization site detected (matching complementary end sequences).';
    }
  }

  return { length, gcContent, tm, mw, hairpinWarning };
}
