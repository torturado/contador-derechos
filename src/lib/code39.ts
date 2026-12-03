// Code 39, the barcode of parcel labels, for the tracking number on «Seguimiento del envío». It reads
// back as the BOE identifier it encodes.

// Nine elements per character (bar, space, bar, …, bar); 1 is a wide element. From the Code 39
// specification (ISO/IEC 16388).
const PATTERNS = {
  '0': '000110100',
  '1': '100100001',
  '2': '001100001',
  '3': '101100000',
  '4': '000110001',
  '5': '100110000',
  '6': '001110000',
  '7': '000100101',
  '8': '100100100',
  '9': '001100100',
  A: '100001001',
  B: '001001001',
  C: '101001000',
  D: '000011001',
  E: '100011000',
  F: '001011000',
  G: '000001101',
  H: '100001100',
  I: '001001100',
  J: '000011100',
  K: '100000011',
  L: '001000011',
  M: '101000010',
  N: '000010011',
  O: '100010010',
  P: '001010010',
  Q: '000000111',
  R: '100000110',
  S: '001000110',
  T: '000010110',
  U: '110000001',
  V: '011000001',
  W: '111000000',
  X: '010010001',
  Y: '110010000',
  Z: '011010000',
  '-': '010000101',
  '*': '010010100',
} as const;

function hasPattern(character: string): character is keyof typeof PATTERNS {
  return Object.hasOwn(PATTERNS, character);
}

const NARROW = 1;
const WIDE = 3;

export interface Barcode {
  /** Total width in narrow-element units, quiet zones not included. */
  width: number;
  /** Left edge and width of each bar, in the same units. */
  bars: Array<{ x: number; width: number }>;
}

/** Bars of a text in Code 39, between its start and stop marks. Fails on a character Code 39 lacks. */
export function code39(text: string): Barcode {
  const bars: Barcode['bars'] = [];
  let x = 0;
  if (text.includes('*')) {
    throw new Error(`"${text}" cannot be drawn as a Code 39 barcode: the asterisk is its start and stop mark.`);
  }
  for (const character of `*${text}*`.split('')) {
    if (!hasPattern(character)) {
      throw new Error(`"${text}" cannot be drawn as a Code 39 barcode: it has no "${character}".`);
    }
    PATTERNS[character].split('').forEach((element, index) => {
      const width = element === '1' ? WIDE : NARROW;
      if (index % 2 === 0) {
        bars.push({ x, width });
      }
      x += width;
    });
    // One narrow space between characters.
    x += NARROW;
  }
  return { width: x - NARROW, bars };
}
