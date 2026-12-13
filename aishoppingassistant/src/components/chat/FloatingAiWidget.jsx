import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import ChatPanel from './ChatPanel';

export default function FloatingAiWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-6 right-6 z-40">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-mocha-900 via-mocha-800 to-blush-700 text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider shadow-2xl shadow-mocha-900/30 hover:scale-105 active:scale-95 transition-all duration-300 group border border-mocha-700/60"
            aria-label="Open AI Shopping Stylist"
          >
            <Sparkles className="w-4 h-4 text-blush-300 animate-pulse" />
            <span>AI Stylist</span>
          </button>
        )}
      </div>

      {/* Floating Chat Drawer in Warm Pastel Palette */}
      {isOpen && (
        <div className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-1.5rem)] sm:w-[420px] h-[580px] max-h-[85vh] bg-[#FAF7F2] rounded-3xl shadow-2xl border border-mocha-300/80 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-[#2C1D13] p-4 text-[#FAF7F2] flex items-center justify-between border-b border-mocha-800 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-mocha-800 text-blush-200 flex items-center justify-center border border-mocha-700 shadow-inner">
                <Sparkles className="w-4 h-4 text-blush-300" />
              </div>
              <div>
                <h3 className="font-serif text-base tracking-wide font-normal">ShopAI Stylist</h3>
                <p className="text-[10px] text-mocha-300 font-mono flex items-center gap-1.5 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping"></span>
                  Active Atelier Consultant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/assistant"
                onClick={() => setIsOpen(false)}
                className="text-[11px] font-mono uppercase bg-white/10 hover:bg-white/20 text-[#FAF7F2] px-2.5 py-1 rounded-full transition-colors"
                title="Open Fullscreen Stylist"
              >
                Expand ↗
              </Link>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/15 text-[#FAF7F2] transition-colors"
                aria-label="Close assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <ChatPanel variant="widget" onNavigate={() => setIsOpen(false)} />
        </div>
      )}
    </>
  );
}
