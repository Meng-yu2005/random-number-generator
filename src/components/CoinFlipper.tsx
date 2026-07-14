/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Coins, Sparkles } from 'lucide-react';
import { CoinConfig } from '../types';

interface CoinFlipperProps {
  onFlip: (results: string[], label: string, config: Partial<CoinConfig>) => void;
}

export default function CoinFlipper({ onFlip }: CoinFlipperProps) {
  const [config, setConfig] = useState<CoinConfig>({
    count: 1,
  });

  const [error, setError] = useState<string | null>(null);

  const handleQuickFlip = (count: number) => {
    setError(null);
    const newConfig = { count };
    setConfig(newConfig);
    triggerFlip(newConfig);
  };

  const triggerFlip = (activeConfig: CoinConfig) => {
    const { count } = activeConfig;

    if (isNaN(count) || count < 1) {
      setError('Please select at least 1 coin to flip.');
      return;
    }

    if (count > 100) {
      setError('You can flip up to 100 coins at once.');
      return;
    }

    setError(null);

    const results: string[] = [];
    for (let i = 0; i < count; i++) {
      results.push(Math.random() > 0.5 ? 'Heads' : 'Tails');
    }

    const label = `Flip: ${count} ${count === 1 ? 'Coin' : 'Coins'}`;
    onFlip(results, label, activeConfig);
  };

  const handleCountChange = (val: string) => {
    const count = parseInt(val, 10);
    setConfig((prev) => ({ ...prev, count: isNaN(count) ? 1 : count }));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Quick Flip Presets */}
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2.5">
          Common Flips
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => handleQuickFlip(1)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1 Coin (Single)
          </button>
          <button
            type="button"
            onClick={() => handleQuickFlip(3)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            3 Coins (Best of 3)
          </button>
          <button
            type="button"
            onClick={() => handleQuickFlip(5)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            5 Coins (Best of 5)
          </button>
          <button
            type="button"
            onClick={() => handleQuickFlip(10)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            10 Coins (Batch)
          </button>
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Inputs Form */}
      <div className="flex flex-col gap-4">
        {/* Coin Count Slider and Numeric Input */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Number of Coins (Quantity)
            </label>
            <span className="font-mono text-sm font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100">
              {config.count} {config.count === 1 ? 'Coin' : 'Coins'}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="20"
              value={config.count}
              onChange={(e) => handleCountChange(e.target.value)}
              className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
            />
            <input
              type="number"
              min="1"
              max="100"
              value={isNaN(config.count) ? '' : config.count}
              onChange={(e) => handleCountChange(e.target.value)}
              className="w-16 px-2 py-1 text-center font-mono text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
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
        onClick={() => triggerFlip(config)}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-amber-500 hover:bg-amber-650 active:bg-amber-700 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-amber-100 shadow-amber-500/10 hover:translate-y-[-1px] active:translate-y-[0px] transition-all duration-200 cursor-pointer"
      >
        <Coins size={16} />
        <span>Flip Coins</span>
      </button>
    </div>
  );
}
