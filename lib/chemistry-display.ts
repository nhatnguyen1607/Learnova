export function chemistrySearch(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd').trim();
}

export function formulaText(value: string) {
  return value.replace(/\d/g, digit => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]);
}

export const molecularColors = {
  C: '#33444a', H: '#fdfefa', N: '#3763b8', O: '#c44057',
  F: '#50a680', Cl: '#2d7e59', Br: '#9a5235', I: '#6c4f9a',
} as const;

export type MolecularElement = keyof typeof molecularColors;

export function shellRadius(index: number, shellCount: number) {
  return .68 + index * 1.35 / Math.max(shellCount - 1, 1);
}
