/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Dice5, Sparkles } from 'lucide-react';
import { DiceConfig } from '../types';

interface DiceRollerProps {
  onRoll: (results: number[], label: string, config: Partial<DiceConfig>) => void;
}

export default function DiceRoller({ onRoll }: DiceRollerProps) {
  const [config, setConfig] = useState<DiceConfig>({
    diceType: 6,
    count: 1,
  });

  const [error, setError] = useState<string | null>(null);

  const diceTypes = [4, 6, 8, 10, 12, 20, 100];

  const handleQuickDiceRoll = (diceType: number, count: number) => {
    setError(null);
    const newConfig = { diceType, count };
    setConfig(newConfig);
    triggerRoll(newConfig);
  };

  const triggerRoll = (activeConfig: DiceConfig) => {
    const { diceType, count } = activeConfig;

    if (isNaN(count) || count < 1) {
      setError('Please select at least 1 die to roll.');
      return;
    }

    if (count > 100) {
      setError('You can roll up to 100 dice at once.');
      return;
    }

    setError(null);

    const results: number[] = [];
    for (let i = 0; i < count; i++) {
      const roll = Math.floor(Math.random() * diceType) + 1;
      results.push(roll);
    }

    const label = `Roll: ${count}d${diceType}`;
    onRoll(results, label, activeConfig);
  };

  const handleTypeChange = (type: number) => {
    setConfig((prev) => ({ ...prev, diceType: type }));
  };

  const handleCountChange = (val: string) => {
    const count = parseInt(val, 10);
    setConfig((prev) => ({ ...prev, count: isNaN(count) ? 1 : count }));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Quick Dice Presets */}
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2.5">
          Common Rolls
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => handleQuickDiceRoll(6, 1)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1d6 (Single)
          </button>
          <button
            type="button"
            onClick={() => handleQuickDiceRoll(6, 2)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            2d6 (Standard)
          </button>
          <button
            type="button"
            onClick={() => handleQuickDiceRoll(20, 1)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1d20 (dnd D20)
          </button>
          <button
            type="button"
            onClick={() => handleQuickDiceRoll(100, 1)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1d100 (Percentile)
          </button>
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Inputs Form */}
      <div className="flex flex-col gap-4">
        {/* Dice Type Grid Selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Select Dice Type (Sides)
          </label>
          <div className="grid grid-cols-4 gap-2">
            {diceTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleTypeChange(type)}
                className={`py-2 px-1 text-sm font-mono font-bold border rounded-xl transition-all duration-200 cursor-pointer ${
                  config.diceType === type
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                d{type}
              </button>
            ))}
          </div>
        </div>

        {/* Dice Count Slider and Numeric Input */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Number of Dice (Quantity)
            </label>
            <span className="font-mono text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              {config.count} {config.count === 1 ? 'Die' : 'Dice'}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="20"
              value={config.count}
              onChange={(e) => handleCountChange(e.target.value)}
              className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <input
              type="number"
              min="1"
              max="100"
              value={isNaN(config.count) ? '' : config.count}
              onChange={(e) => handleCountChange(e.target.value)}
              className="w-16 px-2 py-1 text-center font-mono text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </div>

      {/* Form Error Message */}
      {error && (
        <div className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-100 px-3.5 py-2.5 rounded-xl">
          {error}
        </div>
      )}

      {/* Primary Submit Button */}
      <button
        onClick={() => triggerRoll(config)}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-emerald-100 shadow-emerald-600/10 hover:translate-y-[-1px] active:translate-y-[0px] transition-all duration-200 cursor-pointer"
      >
        <Dice5 size={16} />
        <span>Roll Dice</span>
      </button>
    </div>
  );
}
