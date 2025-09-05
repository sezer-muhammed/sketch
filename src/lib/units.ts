import { Inches } from '@/types/project';

export function toFeetInch(n: Inches): { ft: number; inch: number } {
  const ft = Math.floor(n / 12);
  const inch = Math.round(n - ft * 12);
  return { ft, inch };
}

export function formatInches(n: Inches, mode: 'inch' | 'ft-inch' = 'ft-inch'): string {
  if (mode === 'inch') return `${n}\"`;
  const { ft, inch } = toFeetInch(n);
  return `${ft}\' ${inch}\"`;
}

export function parseFeetInch(input: string): Inches {
  // Supports formats like 3' 6", 3'6, 42"
  const ftMatch = input.match(/(\d+)\s*'/);
  const inMatch = input.match(/(\d+)\s*(?:\"|in|inch|inches)?/i);
  let inches = 0;
  if (ftMatch) inches += parseInt(ftMatch[1], 10) * 12;
  if (inMatch) inches += parseInt(inMatch[1], 10);
  return inches;
}
