/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sparkles, HelpCircle } from 'lucide-react';
import { RangeConfig } from '../types';

interface RangeGeneratorProps {
  onGenerate: (results: number[], label: string, config: Partial<RangeConfig>) => void;
}

export default function RangeGenerator({ onGenerate }: RangeGeneratorProps) {
  const [config, setConfig] = useState<RangeConfig>({
    min: 1,
    max: 100,
    count: 1,
    allowDuplicates: true,
    isDecimal: false,
    decimalPlaces: 2,
    sort: 'none',
  });

  const [error, setError] = useState<string | null>(null);

  const handlePreset = (min: number, max: number, count = 1, isDecimal = false) => {
    setError(null);
    const newConfig = {
      ...config,
      min,
      max,
      count,
      isDecimal,
      allowDuplicates: true,
      sort: 'none' as const,
    };
    setConfig(newConfig);
    triggerGeneration(newConfig);
  };

  const triggerGeneration = (activeConfig: RangeConfig) => {
    const { min, max, count, allowDuplicates, isDecimal, decimalPlaces, sort } = activeConfig;

    if (isNaN(min) || isNaN(max) || isNaN(count)) {
      setError('Please enter valid numeric values.');
      return;
    }

    if (min >= max) {
      setError('Minimum value must be strictly less than the maximum value.');
      return;
    }

    if (count < 1) {
      setError('Quantity to generate must be at least 1.');
      return;
    }

    if (count > 10000) {
      setError('Maximum limit is 10,000 numbers per generation.');
      return;
    }

    if (!isDecimal) {
      const rangeSize = max - min + 1;
      if (!allowDuplicates && count > rangeSize) {
        setError(`Cannot generate ${count} unique integer values within a range of ${rangeSize} possible values.`);
        return;
      }
    }

    setError(null);

    const generated: number[] = [];

    if (isDecimal) {
      if (allowDuplicates) {
        for (let i = 0; i < count; i++) {
          const val = Math.random() * (max - min) + min;
          generated.push(parseFloat(val.toFixed(decimalPlaces)));
        }
      } else {
        // Unique decimals: we can collect set of values
        const set = new Set<string>();
        let attempts = 0;
        const maxAttempts = count * 100;
        while (set.size < count && attempts < maxAttempts) {
          const val = Math.random() * (max - min) + min;
          set.add(val.toFixed(decimalPlaces));
          attempts++;
        }
        
        if (set.size < count) {
          setError('Could not generate enough unique decimal values. Try widening the range or allowing duplicates.');
          return;
        }
        set.forEach((valStr) => generated.push(parseFloat(valStr)));
      }
    } else {
      // Integer generation
      if (allowDuplicates) {
        for (let i = 0; i < count; i++) {
          const val = Math.floor(Math.random() * (max - min + 1)) + min;
          generated.push(val);
        }
      } else {
        // Unique integers
        const set = new Set<number>();
        // If range is relatively small, we can generate a pool and shuffle it for speed/efficiency
        const rangeSize = max - min + 1;
        if (rangeSize <= 10000) {
          const pool: number[] = [];
          for (let i = min; i <= max; i++) {
            pool.push(i);
          }
          // Shuffle
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = pool[i];
            pool[i] = pool[j];
            pool[j] = temp;
          }
          for (let i = 0; i < count; i++) {
            generated.push(pool[i]);
          }
        } else {
          // Large range, draw on sets
          while (set.size < count) {
            const val = Math.floor(Math.random() * (max - min + 1)) + min;
            set.add(val);
          }
          set.forEach((v) => generated.push(v));
        }
      }
    }

    // Handle sorting
    if (sort === 'asc') {
      generated.sort((a, b) => a - b);
    } else if (sort === 'desc') {
      generated.sort((a, b) => b - a);
    }

    const typeLabel = isDecimal ? 'Decimals' : 'Integers';
    const rangeLabel = `Range: ${min} - ${max} (${count} ${typeLabel})`;
    onGenerate(generated, rangeLabel, activeConfig);
  };

  const handleInputChange = (field: keyof RangeConfig, value: string | boolean) => {
    let parsedValue: string | number | boolean = value;
    if (typeof value === 'string' && value !== '') {
      if (field === 'min' || field === 'max' || field === 'count' || field === 'decimalPlaces') {
        parsedValue = value.includes('.') ? parseFloat(value) : parseInt(value, 10);
      }
    }

    setConfig((prev) => {
      const next = { ...prev, [field]: parsedValue };
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Quick Presets */}
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2.5">
          Quick Presets
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => handlePreset(1, 10)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1 – 10
          </button>
          <button
            type="button"
            onClick={() => handlePreset(1, 100)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1 – 100
          </button>
          <button
            type="button"
            onClick={() => handlePreset(1, 6)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            1 – 6 (D6 Roll)
          </button>
          <button
            type="button"
            onClick={() => handlePreset(0, 1, 1, true)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            0 – 1 (Decimal)
          </button>
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Inputs Form */}
      <div className="flex flex-col gap-4">
        {/* Min & Max Inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Minimum (Min)
            </label>
            <input
              type="number"
              value={isNaN(config.min) ? '' : config.min}
              onChange={(e) => handleInputChange('min', e.target.value)}
              className="px-3.5 py-2 text-sm font-mono font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
              placeholder="e.g. 1"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Maximum (Max)
            </label>
            <input
              type="number"
              value={isNaN(config.max) ? '' : config.max}
              onChange={(e) => handleInputChange('max', e.target.value)}
              className="px-3.5 py-2 text-sm font-mono font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
              placeholder="e.g. 100"
            />
          </div>
        </div>

        {/* Quantity / Count */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Quantity of Numbers to Generate
          </label>
          <input
            type="number"
            min="1"
            max="1000"
            value={isNaN(config.count) ? '' : config.count}
            onChange={(e) => handleInputChange('count', e.target.value)}
            className="px-3.5 py-2 text-sm font-mono font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
            placeholder="e.g. 1"
          />
        </div>

        {/* Toggles Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 p-4 rounded-xl">
          {/* Allow Duplicates Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-700">Allow Duplicates</span>
              <span className="text-[10px] text-slate-400">Can repeating values occur?</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={config.allowDuplicates}
                onChange={(e) => handleInputChange('allowDuplicates', e.target.checked)}
                className="sr-only peer"
                disabled={config.isDecimal === false && (config.max - config.min + 1) < config.count}
              />
              <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Decimal Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-700">Decimal Mode</span>
              <span className="text-[10px] text-slate-400">Generate floating points</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={config.isDecimal}
                onChange={(e) => handleInputChange('isDecimal', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        </div>

        {/* Conditional Decimals Precision Settings */}
        {config.isDecimal && (
          <div className="flex items-center gap-4 bg-indigo-50/40 border border-indigo-100 p-3.5 rounded-xl transition-all duration-300">
            <span className="text-xs font-semibold text-indigo-800">Decimal Places (Precision):</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleInputChange('decimalPlaces', p.toString())}
                  className={`w-8 h-8 rounded-lg text-xs font-mono font-bold border transition-all duration-200 cursor-pointer ${
                    config.decimalPlaces === p
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sorting options */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Sort Output Results
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['none', 'asc', 'desc'] as const).map((sorting) => (
              <button
                key={sorting}
                type="button"
                onClick={() => handleInputChange('sort', sorting)}
                className={`py-2 text-xs font-semibold border rounded-xl transition-all duration-200 cursor-pointer ${
                  config.sort === sorting
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {sorting === 'none' ? 'None (Random)' : sorting === 'asc' ? 'Ascending' : 'Descending'}
              </button>
            ))}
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
        onClick={() => triggerGeneration(config)}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-indigo-100 shadow-indigo-600/10 hover:translate-y-[-1px] active:translate-y-[0px] transition-all duration-200 cursor-pointer"
      >
        <Sparkles size={16} />
        <span>Generate Random Number</span>
      </button>
    </div>
  );
}
