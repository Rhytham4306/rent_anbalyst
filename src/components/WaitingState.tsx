import { Sparkles, BarChart3, TrendingUp, Compass, Info } from 'lucide-react';

export default function WaitingState() {
  return (
    <div id="waiting-state-panel" className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col justify-center items-center text-center h-full min-h-[450px]">
      <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mb-6 border border-teal-100 shadow-xs">
        <Sparkles className="w-8 h-8 text-teal-600 animate-pulse" />
      </div>

      <h3 className="font-heading text-lg font-bold text-slate-800 uppercase tracking-widest mb-2">
        Pricing Analytics Intelligence
      </h3>
      <p className="text-slate-500 text-xs max-w-md mb-8 leading-relaxed font-sans uppercase tracking-wider">
        Inputs about location, season, unit sizes, and occupancy bounds are evaluated against market curves to formulate recommended rates.
      </p>

      {/* Analytical Guidelines Card */}
      <div className="w-full max-w-md bg-slate-50 rounded-xl p-5 border border-slate-200 text-left space-y-4 shadow-3xs">
        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Info className="w-4 h-4 text-teal-600" />
          Pricing Core Principles
        </h4>

        <div className="space-y-3 font-sans">
          <div className="flex gap-3">
            <BarChart3 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Occupancy Multipliers</span>
              <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                Higher market occupancy levels signal supply shortages, prompting rate premiums. Under-indexing occupancy recommends friendly entry rates.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Compass className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Regional Seasonality</span>
              <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                Accounts for weather curves, peak holiday durations, and local cultural festivities to formulate target pricing bounds.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <TrendingUp className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Unit Composition Weights</span>
              <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                Evaluates bedroom capacity and custom listing tiers to ensure robust baseline parameters before market matching.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Preset helper text */}
      <span className="mt-8 text-[11px] text-slate-400 font-mono uppercase tracking-widest">
        ← Select any of the pre-set markets to generate an evaluation report
      </span>
    </div>
  );
}
