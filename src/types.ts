export type ToolId =
  | 'dna-mw'
  | 'dna-utils'
  | 'dna-rna'
  | 'dna-protein'
  | 'rna-mw'
  | 'protein-mw'
  | 'aa-reference'
  | 'gc-content'
  | 'orf-finder'
  | 'primer-calc'
  | 'education';

export interface Tool {
  id: ToolId;
  name: string;
  description: string;
  category: 'dna' | 'rna' | 'protein' | 'utilities' | 'education';
  popular?: boolean;
}

export interface AminoAcid {
  letter: string;
  threeLetter: string;
  fullName: string;
  weight: number; // in Da
  property: 'Hydrophobic' | 'Polar' | 'Acidic' | 'Basic' | 'Other';
  formula: string;
}

export interface EducationalArticle {
  id: string;
  title: string;
  category: string;
  content: string;
}

export interface ORFResult {
  frame: number;
  start: number;
  end: number;
  length: number; // in bp
  proteinLength: number; // in AA
  sequence: string; // nucleotide sequence
  protein: string; // peptide sequence
}
