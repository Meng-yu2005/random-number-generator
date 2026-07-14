/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GeneratorType = 'number' | 'dice' | 'coin';

export interface HistoryItem {
  id: string;
  timestamp: number; // unix epoch ms
  type: GeneratorType;
  label: string; // e.g., "Range: 1 - 100", "Roll: 3d6", "Flips: 5 Coins"
  results: (number | string)[]; // Numeric or textual results
  sum?: number; // Optional sum for dice rolls
  config: {
    min?: number;
    max?: number;
    count?: number;
    allowDuplicates?: boolean;
    isDecimal?: boolean;
    decimalPlaces?: number;
    diceType?: number;
    diceCount?: number;
    coinCount?: number;
  };
}

export interface RangeConfig {
  min: number;
  max: number;
  count: number;
  allowDuplicates: boolean;
  isDecimal: boolean;
  decimalPlaces: number;
  sort: 'none' | 'asc' | 'desc';
}

export interface DiceConfig {
  diceType: number; // 4, 6, 8, 10, 12, 20, 100
  count: number;
}

export interface CoinConfig {
  count: number;
}
