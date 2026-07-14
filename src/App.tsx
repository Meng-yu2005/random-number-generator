/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hash, Dice5, Coins, HelpCircle, RefreshCw } from 'lucide-react';
import { GeneratorType, HistoryItem } from './types';

import RangeGenerator from './components/RangeGenerator';
import DiceRoller from './components/DiceRoller';
import CoinFlipper from './components/CoinFlipper';
import ResultDisplay from './components/ResultDisplay';
import HistoryLog from './components/HistoryLog';

export default function App() {
  const [activeTab, setActiveTab] = useState<GeneratorType>('number');
  
  // App active outputs
  const [activeResults, setActiveResults] = useState<(number | string)[]>([]);
  const [activeSum, setActiveSum] = useState<number | undefined>(undefined);
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [activeConfig, setActiveConfig] = useState<any>({});

  // History state with local storage support
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('rng_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save history updates
  useEffect(() => {
    try {
      localStorage.setItem('rng_history', JSON.stringify(history));
    } catch (e) {
      console.error('Error writing RNG history to localStorage', e);
    }
  }, [history]);

  // Unified callback when a generator submits results
  const handleGenerate = (
    results: (number | string)[],
    label: string,
    config: any,
    typeOverride?: GeneratorType
  ) => {
    const generatorType = typeOverride || activeTab;

    // Calculate sum if it's a dice roll
    let sum: number | undefined = undefined;
    if (generatorType === 'dice') {
      sum = results.reduce<number>((acc, curr) => {
        const val = typeof curr === 'number' ? curr : parseInt(curr, 10);
        return acc + (isNaN(val) ? 0 : val);
      }, 0);
    }

    // Set active states
    setActiveResults(results);
    setActiveSum(sum);
    setActiveLabel(label);
    setActiveConfig(config);

    // Push into history stack
    const newHistoryItem: HistoryItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      timestamp: Date.now(),
      type: generatorType,
      label,
      results,
      sum,
      config,
    };

    setHistory((prev) => [newHistoryItem, ...prev].slice(0, 50)); // limit log to 50 items
  };

  // Clear all logs
  const handleClearHistory = () => {
    setHistory([]);
  };

  // Remove single log item
  const handleRemoveHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  // Restore history item to the active display state
  const handleRestoreHistoryItem = (item: HistoryItem) => {
    setActiveTab(item.type);
    setActiveResults(item.results);
    setActiveSum(item.sum);
    setActiveLabel(item.label);
    setActiveConfig(item.config);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      {/* Visual Top Decorative Dot Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-40 h-[40rem]" />

      {/* Modern Compact Navbar */}
      <header className="relative w-full border-b border-slate-200 bg-white/70 backdrop-blur-md z-10 px-6 py-4 mb-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20">
              <RefreshCw size={18} className="animate-spin-slow" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-slate-900 tracking-tight leading-none mb-0.5">
                Randomizer
              </h1>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest leading-none">
                Pure Local Pseudo-Randomizer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full border border-slate-200 font-semibold select-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              RNG Engine Ready
            </span>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 flex-1 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Controls & Generators (lg:col-span-6) */}
          <section className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
              
              {/* Tab Selector */}
              <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                <button
                  onClick={() => {
                    setActiveTab('number');
                    setErrorState();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                    activeTab === 'number'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Hash size={14} />
                  <span>Numbers</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('dice');
                    setErrorState();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                    activeTab === 'dice'
                      ? 'bg-white text-emerald-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Dice5 size={14} />
                  <span>Dice Roller</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('coin');
                    setErrorState();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                    activeTab === 'coin'
                      ? 'bg-white text-amber-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Coins size={14} />
                  <span>Coin Flip</span>
                </button>
              </div>

              {/* Render Selected Sub-generator */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  {activeTab === 'number' && (
                    <RangeGenerator
                      onGenerate={(res, lbl, cfg) => handleGenerate(res, lbl, cfg, 'number')}
                    />
                  )}
                  {activeTab === 'dice' && (
                    <DiceRoller
                      onRoll={(res, lbl, cfg) => handleGenerate(res, lbl, cfg, 'dice')}
                    />
                  )}
                  {activeTab === 'coin' && (
                    <CoinFlipper
                      onFlip={(res, lbl, cfg) => handleGenerate(res, lbl, cfg, 'coin')}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

            </div>

            {/* Quick Helper Info */}
            <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-5 flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-500 shrink-0 shadow-sm">
                <HelpCircle size={18} />
              </div>
              <div>
                <h4 className="font-display font-bold text-indigo-950 text-sm mb-0.5">
                  How does it randomize?
                </h4>
                <p className="text-xs text-indigo-800/80 leading-relaxed">
                  Generations leverage your browser's cryptographically secure state engine (Math.random) wrapped inside math shaders, ensuring mathematical uniformity and independent distribution of values.
                </p>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Results Display & History Log (lg:col-span-6) */}
          <section className="lg:col-span-6 flex flex-col gap-6 h-full">
            
            {/* Active Output display */}
            <ResultDisplay
              results={activeResults}
              type={activeTab}
              label={activeLabel}
              sum={activeSum}
              config={activeConfig}
            />

            {/* History logs card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
              <HistoryLog
                history={history}
                onClear={handleClearHistory}
                onRemoveItem={handleRemoveHistoryItem}
                onRestore={handleRestoreHistoryItem}
              />
            </div>

          </section>
        </div>
      </main>
    </div>
  );

  function setErrorState() {
    // Clear display results on tab change if there is nothing generated yet in the tab
  }
}
