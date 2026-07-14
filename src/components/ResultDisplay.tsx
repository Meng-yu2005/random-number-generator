/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check, Dice5, Coins, Hash } from 'lucide-react';

interface ResultDisplayProps {
  results: (number | string)[];
  type: 'number' | 'dice' | 'coin';
  label: string;
  sum?: number;
  config: {
    min?: number;
    max?: number;
    isDecimal?: boolean;
    decimalPlaces?: number;
    diceType?: number;
  };
}

export default function ResultDisplay({
  results,
  type,
  label,
  sum,
  config,
}: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [displayResults, setDisplayResults] = useState<(number | string)[]>(results);
  const [displaySum, setDisplaySum] = useState<number | undefined>(sum);
  const [isShuffling, setIsShuffling] = useState(false);
  const shuffleTimerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  // Trigger shuffle animation whenever the core results change
  useEffect(() => {
    if (results.length === 0) {
      setDisplayResults([]);
      setDisplaySum(undefined);
      return;
    }

    // Cancel existing timers if any
    if (shuffleTimerRef.current) clearTimeout(shuffleTimerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);

    setIsShuffling(true);

    const duration = 650; // ms
    const tickRate = 50; // ms

    // Run active interval to randomize intermediate values
    intervalRef.current = window.setInterval(() => {
      setDisplayResults(
        results.map(() => {
          if (type === 'number') {
            const min = config.min ?? 1;
            const max = config.max ?? 100;
            if (config.isDecimal) {
              const val = Math.random() * (max - min) + min;
              return parseFloat(val.toFixed(config.decimalPlaces ?? 2));
            } else {
              return Math.floor(Math.random() * (max - min + 1)) + min;
            }
          } else if (type === 'dice') {
            const diceMax = config.diceType ?? 6;
            return Math.floor(Math.random() * diceMax) + 1;
          } else {
            // coin
            return Math.random() > 0.5 ? 'Heads' : 'Tails';
          }
        })
      );

      if (type === 'dice' && sum !== undefined) {
        // approximate intermediate sums
        setDisplaySum(Math.floor(Math.random() * sum) + results.length);
      }
    }, tickRate);

    // Stop shuffling and settle on the final true results
    shuffleTimerRef.current = window.setTimeout(() => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDisplayResults(results);
      setDisplaySum(sum);
      setIsShuffling(false);
    }, duration);

    return () => {
      if (shuffleTimerRef.current) clearTimeout(shuffleTimerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [results, type, sum, config]);

  const handleCopy = () => {
    if (results.length === 0) return;
    const textToCopy = type === 'dice' && sum !== undefined
      ? `Results: [${results.join(', ')}] (Sum: ${sum})`
      : results.join(', ');
    
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Dice Dot Positions helper for rendering authentic D6
  const renderD6Dots = (value: number) => {
    const dotPositions: Record<number, number[]> = {
      1: [4],
      2: [2, 6],
      3: [2, 4, 6],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };

    const activeDots = dotPositions[value] || [];

    return (
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-10 h-10 p-1">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {activeDots.includes(i) && (
              <motion.div
                layoutId={`dot-${i}`}
                className="w-2 h-2 rounded-full bg-slate-800"
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  // Render visual dice element
  const renderDiceVisual = (val: number | string) => {
    const numericVal = typeof val === 'number' ? val : parseInt(val);
    const isD6 = config.diceType === 6;

    return (
      <motion.div
        initial={{ scale: 0.8, rotate: -15, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 200 }}
        className="relative flex flex-col items-center justify-center w-20 h-20 bg-white border-2 border-slate-200 rounded-xl shadow-md cursor-default select-none group hover:border-indigo-400 hover:shadow-indigo-50/50 transition-all duration-300"
      >
        {isD6 && numericVal >= 1 && numericVal <= 6 ? (
          renderD6Dots(numericVal)
        ) : (
          <div className="flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-bold text-slate-800">{numericVal}</span>
            <span className="text-[9px] font-semibold text-indigo-500 uppercase tracking-wider">
              d{config.diceType}
            </span>
          </div>
        )}
      </motion.div>
    );
  };

  // Render visual coin element
  const renderCoinVisual = (val: number | string) => {
    const isHeads = val === 'Heads';
    return (
      <motion.div
        animate={isShuffling ? { rotateY: 360 * 2 } : { rotateY: 0 }}
        transition={{ duration: 0.65, ease: "easeInOut" }}
        className={`w-20 h-20 rounded-full border-4 flex items-center justify-center font-bold text-lg select-none shadow-lg transition-all duration-300 ${
          isHeads
            ? 'bg-amber-100 border-amber-400 text-amber-800 shadow-amber-100/50'
            : 'bg-slate-100 border-slate-400 text-slate-700 shadow-slate-100/50'
        }`}
      >
        <div className="flex flex-col items-center justify-center">
          <span className="text-xl font-display font-extrabold tracking-wide">
            {isHeads ? 'H' : 'T'}
          </span>
          <span className="text-[9px] font-sans font-bold uppercase tracking-wider opacity-80">
            {val}
          </span>
        </div>
      </motion.div>
    );
  };

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50 p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 mb-4 shadow-sm animate-pulse">
          <Hash size={24} />
        </div>
        <h3 className="font-display font-semibold text-slate-700 text-base mb-1">
          Ready to Generate
        </h3>
        <p className="text-sm text-slate-400 max-w-xs">
          Select a mode and parameters on the left, then click generate to roll the numbers.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl shadow-sm p-6 overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-0.5">
            Active Result
          </span>
          <h3 className="font-display font-bold text-slate-800 text-base flex items-center gap-2">
            {type === 'number' && <Hash size={18} className="text-indigo-500" />}
            {type === 'dice' && <Dice5 size={18} className="text-emerald-500" />}
            {type === 'coin' && <Coins size={18} className="text-amber-500" />}
            {label}
          </h3>
        </div>
        
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <Check size={14} className="text-emerald-500" />
              <span className="text-emerald-600 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Primary Display Content */}
      <div className="flex-1 flex flex-col justify-center items-center py-6 min-h-[12rem]">
        {type === 'number' ? (
          displayResults.length === 1 ? (
            // Giant Single Number Display
            <div className="text-center">
              <motion.div
                key={displayResults[0].toString()}
                initial={{ scale: 0.9, opacity: 0.8 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`font-mono text-7xl md:text-8xl font-extrabold tracking-tight select-all transition-colors duration-200 ${
                  isShuffling ? 'text-indigo-400 scale-95' : 'text-slate-900'
                }`}
              >
                {displayResults[0]}
              </motion.div>
            </div>
          ) : (
            // Multiple Numbers Layout
            <div className="w-full">
              <div className="flex flex-wrap justify-center gap-2 max-h-56 overflow-y-auto p-1 custom-scrollbar">
                <AnimatePresence mode="popLayout">
                  {displayResults.map((val, idx) => (
                    <motion.div
                      key={`${idx}-${val}`}
                      layout
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ type: 'spring', damping: 15 }}
                      className={`font-mono text-lg font-bold px-4 py-2 border rounded-xl shadow-sm cursor-default select-none min-w-[3rem] text-center ${
                        isShuffling
                          ? 'bg-indigo-50/50 border-indigo-200 text-indigo-600'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      {val}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <div className="text-center mt-3">
                <span className="text-xs font-medium text-slate-400">
                  Generated {displayResults.length} values
                </span>
              </div>
            </div>
          )
        ) : type === 'dice' ? (
          // Dice Results Layout
          <div className="w-full flex flex-col items-center">
            <div className="flex flex-wrap justify-center gap-3 max-h-52 overflow-y-auto p-1.5 custom-scrollbar">
              {displayResults.map((val, idx) => (
                <div key={idx}>
                  {renderDiceVisual(val)}
                </div>
              ))}
            </div>
            {displaySum !== undefined && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex items-baseline gap-2 bg-slate-50 px-4 py-2 border border-slate-200 rounded-xl shadow-sm"
              >
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Total Sum:
                </span>
                <span className="font-mono text-2xl font-black text-slate-800">
                  {displaySum}
                </span>
              </motion.div>
            )}
          </div>
        ) : (
          // Coin Flipping Layout
          <div className="w-full flex flex-col items-center">
            <div className="flex flex-wrap justify-center gap-4 max-h-52 overflow-y-auto p-1.5 custom-scrollbar">
              {displayResults.map((val, idx) => (
                <div key={idx}>
                  {renderCoinVisual(val)}
                </div>
              ))}
            </div>
            
            {/* Flipping aggregates info */}
            <div className="mt-6 flex gap-4 bg-slate-50 px-4 py-2 border border-slate-200 rounded-xl shadow-sm">
              <div className="text-center px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Heads
                </span>
                <span className="font-mono text-lg font-bold text-amber-600">
                  {displayResults.filter((r) => r === 'Heads').length}
                </span>
              </div>
              <div className="w-px bg-slate-200 self-stretch" />
              <div className="text-center px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Tails
                </span>
                <span className="font-mono text-lg font-bold text-slate-600">
                  {displayResults.filter((r) => r === 'Tails').length}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Decorative footer label */}
      <div className="border-t border-slate-100 pt-3 text-center">
        <span className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
          ● Secure Local Pseudo-Random Stream
        </span>
      </div>
    </div>
  );
}
