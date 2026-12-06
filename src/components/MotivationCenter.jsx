import React, { useState } from 'react';
import { Flame, Sparkles, Award, RotateCcw } from 'lucide-react';

export default function MotivationCenter() {
  const quotes = [
    { text: "Plan the next move before the world sees it.", author: "Thomas Shelby" },
    { text: "Operational excellence is not an act, it is a consistent routine.", author: "SHELBY OS Principle II" },
    { text: "Concentrate focus on execution. Strategy without speed is a static concept.", author: "SHELBY OS Principle V" },
    { text: "The path is set in the daily planning, not the outcome.", author: "SHELBY OS Principle VIII" }
  ];

  const [activeQuoteIdx, setActiveQuoteIdx] = useState(0);

  const rotateQuote = () => {
    setActiveQuoteIdx((activeQuoteIdx + 1) % quotes.length);
  };

  const principles = [
    { title: "Principle I: Rigid Schedule blocks", desc: "Lock down specific time windows in the Daily Planner for high priority tasks and disable messaging platforms." },
    { title: "Principle II: Skill Inventory Logs", desc: "Audit skills and competencies. Slide progress ranges up as goals milestones get checked off." },
    { title: "Principle III: Heuristic AI queries", desc: "Interact with the AI Assistant to test roadmap compatibility scores and generate career structures." }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Flame size={24} className="text-gold animate-pulse" /> Motivation Room
        </h2>
        <p className="text-sm text-dark-muted">
          Review core system directives, success principles, and configure daily coach insights.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Quote Plate card */}
        <div className="md:col-span-2 glass-card p-6 border-gold/15 bg-gradient-to-r from-dark-card to-dark-surface flex flex-col justify-between min-h-[220px]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gold font-mono">
                System Directive Quote
              </span>
              <button 
                onClick={rotateQuote}
                className="p-1 rounded hover:bg-gold/10 text-gold transition-colors duration-200 cursor-pointer"
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <div className="py-2">
              <p className="text-lg font-bold text-white italic tracking-wide text-glow">
                “{quotes[activeQuoteIdx].text}”
              </p>
              <span className="block text-xs text-gold mt-4 font-mono font-medium">
                — {quotes[activeQuoteIdx].author}
              </span>
            </div>
          </div>
          <div className="border-t border-gold/5 pt-3 text-[10px] text-dark-muted font-mono uppercase">
            OPERATIVE DIRECTIVE ACTIVE
          </div>
        </div>

        {/* Growth Tip panel */}
        <div className="glass-card p-5 border-gold/10 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white flex items-center gap-2 text-xs tracking-wider uppercase mb-3">
              <Sparkles size={16} className="text-gold" /> AI Daily Mindset
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              "Focus score index is at 88%. Increment your study blocks by 15 minutes today to trigger the 'Deep Focus' badge. Continue scheduling high priority logs."
            </p>
          </div>
          <span className="block text-[9px] text-gold font-mono uppercase tracking-widest mt-4">
            — SHELBY Coach Insights
          </span>
        </div>

      </div>

      {/* Operational Principles list */}
      <div className="glass-card p-6 border-gold/10">
        <h3 className="font-bold text-white flex items-center gap-2 text-sm tracking-wide uppercase mb-5">
          <Award size={18} className="text-gold" /> System Execution Principles
        </h3>
        <div className="space-y-6">
          {principles.map((pr, idx) => (
            <div key={idx} className="flex gap-4 items-start">
              <span className="text-lg font-extrabold text-gold font-mono leading-none">
                0{idx + 1}
              </span>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">{pr.title}</h4>
                <p className="text-xs text-dark-muted mt-1 leading-relaxed max-w-3xl">
                  {pr.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

