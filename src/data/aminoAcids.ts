import { AminoAcid } from '../types';

export const AMINO_ACIDS: AminoAcid[] = [
  { letter: 'A', threeLetter: 'Ala', fullName: 'Alanine', weight: 89.09, property: 'Hydrophobic', formula: 'C3H7NO2' },
  { letter: 'R', threeLetter: 'Arg', fullName: 'Arginine', weight: 174.20, property: 'Basic', formula: 'C6H14N4O2' },
  { letter: 'N', threeLetter: 'Asn', fullName: 'Asparagine', weight: 132.12, property: 'Polar', formula: 'C4H8N2O3' },
  { letter: 'D', threeLetter: 'Asp', fullName: 'Aspartate', weight: 133.10, property: 'Acidic', formula: 'C4H7NO4' },
  { letter: 'C', threeLetter: 'Cys', fullName: 'Cysteine', weight: 121.16, property: 'Polar', formula: 'C3H7NO2S' },
  { letter: 'Q', threeLetter: 'Gln', fullName: 'Glutamine', weight: 146.15, property: 'Polar', formula: 'C5H10N2O3' },
  { letter: 'E', threeLetter: 'Glu', fullName: 'Glutamate', weight: 147.13, property: 'Acidic', formula: 'C5H9NO4' },
  { letter: 'G', threeLetter: 'Gly', fullName: 'Glycine', weight: 75.07, property: 'Hydrophobic', formula: 'C2H5NO2' },
  { letter: 'H', threeLetter: 'His', fullName: 'Histidine', weight: 155.16, property: 'Basic', formula: 'C6H9N3O2' },
  { letter: 'I', threeLetter: 'Ile', fullName: 'Isoleucine', weight: 131.17, property: 'Hydrophobic', formula: 'C6H13NO2' },
  { letter: 'L', threeLetter: 'Leu', fullName: 'Leucine', weight: 131.17, property: 'Hydrophobic', formula: 'C6H13NO2' },
  { letter: 'K', threeLetter: 'Lys', fullName: 'Lysine', weight: 146.19, property: 'Basic', formula: 'C6H14N2O2' },
  { letter: 'M', threeLetter: 'Met', fullName: 'Methionine', weight: 149.21, property: 'Hydrophobic', formula: 'C5H11NO2S' },
  { letter: 'F', threeLetter: 'Phe', fullName: 'Phenylalanine', weight: 165.19, property: 'Hydrophobic', formula: 'C9H11NO2' },
  { letter: 'P', threeLetter: 'Pro', fullName: 'Proline', weight: 115.13, property: 'Hydrophobic', formula: 'C5H9NO2' },
  { letter: 'S', threeLetter: 'Ser', fullName: 'Serine', weight: 105.09, property: 'Polar', formula: 'C3H7NO3' },
  { letter: 'T', threeLetter: 'Thr', fullName: 'Threonine', weight: 119.12, property: 'Polar', formula: 'C4H9NO3' },
  { letter: 'W', threeLetter: 'Trp', fullName: 'Tryptophan', weight: 204.23, property: 'Hydrophobic', formula: 'C11H12N2O2' },
  { letter: 'Y', threeLetter: 'Tyr', fullName: 'Tyrosine', weight: 181.19, property: 'Polar', formula: 'C9H11NO3' },
  { letter: 'V', threeLetter: 'Val', fullName: 'Valine', weight: 117.15, property: 'Hydrophobic', formula: 'C5H11NO2' }
];

export const AMINO_ACID_MAP = new Map<string, AminoAcid>(
  AMINO_ACIDS.map((aa) => [aa.letter, aa])
);
