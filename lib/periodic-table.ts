import rows from './periodic-table-data.json';

// Configurations and chemical families: PubChem Periodic Table; Lr ground state: NIST ASD.
export const elementFamilies = {
  alkali: 'Kim loại kiềm',
  earth: 'Kim loại kiềm thổ',
  transition: 'Kim loại chuyển tiếp',
  post: 'Kim loại sau chuyển tiếp',
  metalloid: 'Á kim',
  nonmetal: 'Phi kim',
  halogen: 'Halogen',
  noble: 'Khí hiếm',
  lanthanide: 'Họ lantan',
  actinide: 'Họ actini',
} as const;

type Family = keyof typeof elementFamilies;
type ElementRow = [string, string, string, Family, number, number, string, number[], boolean, number];

export const periodicElements = (rows as ElementRow[]).map((row, index) => {
  const [symbol, english, name, family, period, column, configuration, shells, theoretical, isotope] = row;
  return {
    id: 'atom-' + symbol.toLowerCase(), symbol, english, name, family, period, column,
    configuration, shells, theoretical, isotope, number: index + 1,
    row: family === 'lanthanide' ? 9 : family === 'actinide' ? 10 : period,
  };
});

export type PeriodicElement = (typeof periodicElements)[number];
export const elementById = new Map(periodicElements.map(element => [element.id, element]));
export const carbon = periodicElements[5];
