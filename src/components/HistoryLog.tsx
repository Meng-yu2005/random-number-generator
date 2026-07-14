/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash2, Copy, Check, RotateCcw, Clock, Layers } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistoryLogProps {
  history: HistoryItem[];
  onClear: () => void;
  onRemoveItem: (id: string) => void;
  onRestore: (item: HistoryItem) => void;
}

export default function HistoryLog({
  history,
  onClear,
  onRemoveItem,
  onRestore,
}: HistoryLogProps) {
  const [copyStatus, setCopyStatus] = useState<Record<string, boolean>>({});

  const formatTime = (epochMs: number) => {
    const d = new Date(epochMs);
    const hrs = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    const secs = String(d.getSeconds()).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const handleCopy = (e: React.MouseEvent, item: HistoryItem) => {
    e.stopPropagation(); // Avoid triggering restore
    const textToCopy = item.sum !== undefined
      ? `Results: [${item.results.join(', ')}] (Sum: ${item.sum})`
      : item.results.join(', ');

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopyStatus((prev) => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        setCopyStatus((prev) => ({ ...prev, [item.id]: false }));
      }, 1500);
    });
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-slate-100 rounded-2xl bg-slate-50/30">
        <Clock size={20} className="text-slate-300 mb-2" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
          No History Yet
        </span>
        <span className="text-[11px] text-slate-400 mt-1 max-w-[180px]">
          Generations will be logged here for quick reference and recall.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* History Header */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <Layers size={14} className="text-slate-400" />
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Recent Log ({history.length})
          </h4>
        </div>
        <button
          onClick={onClear}
          className="text-xs font-semibold text-rose-500 hover:text-rose-600 active:text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
        >
          Clear All
        </button>
      </div>

      {/* History Scrollable List */}
      <div className="flex-1 overflow-y-auto max-h-[380px] pr-1.5 flex flex-col gap-2 custom-scrollbar">
        {history.map((item) => {
          const isCopied = copyStatus[item.id] || false;
          return (
            <div
              key={item.id}
              onClick={() => onRestore(item)}
              className="group flex flex-col gap-2 p-3 bg-slate-50 hover:bg-indigo-50/30 border border-slate-100 hover:border-indigo-100 rounded-xl cursor-pointer transition-all duration-200"
            >
              {/* Row Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold text-slate-400 bg-slate-200/60 px-1.5 py-0.5 rounded">
                    {formatTime(item.timestamp)}
                  </span>
                  <span className="text-xs font-bold text-slate-700 truncate max-w-[130px]">
                    {item.label}
                  </span>
                </div>

                {/* Individual Action Row */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  {/* Restore */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRestore(item);
                    }}
                    className="p-1 text-slate-400 hover:text-indigo-600 rounded hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                    title="Load back to main screen"
                  >
                    <RotateCcw size={12} />
                  </button>

                  {/* Copy */}
                  <button
                    onClick={(e) => handleCopy(e, item)}
                    className="p-1 text-slate-400 hover:text-indigo-600 rounded hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                    title="Copy results"
                  >
                    {isCopied ? (
                      <Check size={12} className="text-emerald-500" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </button>

                  {/* Delete */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveItem(item.id);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                    title="Delete item"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {/* Row Body (Compact Results List) */}
              <div className="flex flex-wrap items-center gap-1">
                {item.results.slice(0, 10).map((res, index) => (
                  <span
                    key={index}
                    className="font-mono text-[10px] font-bold px-2 py-0.5 bg-white border border-slate-200/80 rounded text-slate-600 shadow-sm"
                  >
                    {res}
                  </span>
                ))}
                {item.results.length > 10 && (
                  <span className="text-[10px] font-semibold text-slate-400 px-1">
                    +{item.results.length - 10} more
                  </span>
                )}
                {item.sum !== undefined && (
                  <span className="font-mono text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 border border-emerald-100/50 rounded ml-auto">
                    Sum: {item.sum}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
