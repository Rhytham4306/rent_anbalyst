import { useState, useEffect } from 'react';
import { Sparkles, Building, BarChart3, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { PropertyInputs, PricingResult, AnalysisRecord } from './types';
import PropertyInputForm from './components/PropertyInputForm';
import AnalysisResultDisplay from './components/AnalysisResultDisplay';
import WaitingState from './components/WaitingState';
import HistoryList from './components/HistoryList';

export default function App() {
  const [historyRecords, setHistoryRecords] = useState<AnalysisRecord[]>([]);
  const [activeInputs, setActiveInputs] = useState<PropertyInputs | null>(null);
  const [activeResult, setActiveResult] = useState<PricingResult | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | undefined>(undefined);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('str_pricing_history');
      if (saved) {
        setHistoryRecords(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to parse saved local history:', e);
    }
  }, []);

  // Save history helper
  const saveHistory = (updated: AnalysisRecord[]) => {
    setHistoryRecords(updated);
    try {
      localStorage.setItem('str_pricing_history', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to write history to localStorage:', e);
    }
  };

  const handleTriggerAnalysis = async (inputs: PropertyInputs) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inputs),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error occurred during pricing evaluation.');
      }

      const result: PricingResult = await response.json();

      // Create history entry
      const recordId = `record-${Date.now()}`;
      const newRecord: AnalysisRecord = {
        id: recordId,
        createdAt: new Date().toISOString(),
        inputs,
        result,
      };

      const updatedHistory = [newRecord, ...historyRecords];
      saveHistory(updatedHistory);

      // Set active view properties
      setActiveInputs(inputs);
      setActiveResult(result);
      setActiveRecordId(recordId);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setErrorMsg(err.message || 'An unexpected error occurred while communicating with the pricing analyst service.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRecord = (record: AnalysisRecord) => {
    setActiveInputs(record.inputs);
    setActiveResult(record.result);
    setActiveRecordId(record.id);
    setErrorMsg(null);
  };

  const handleDeleteRecord = (id: string) => {
    const updated = historyRecords.filter((r) => r.id !== id);
    saveHistory(updated);
    if (activeRecordId === id) {
      setActiveRecordId(undefined);
      setActiveInputs(null);
      setActiveResult(null);
    }
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to clear your entire analysis log? This cannot be undone.')) {
      saveHistory([]);
      setActiveRecordId(undefined);
      setActiveInputs(null);
      setActiveResult(null);
    }
  };

  return (
    <div id="main-container" className="min-h-screen flex flex-col font-sans select-none antialiased bg-slate-50/50">
      
      {/* Premium Navigation Header */}
      <header id="app-header" className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-8 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center shrink-0">
            <Building className="w-4.5 h-4.5 text-white" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-bold tracking-tight text-slate-800 uppercase text-sm font-heading">RentIQ Analyst</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold hidden sm:inline">Vacation Rental Pricing</span>
          </div>
        </div>
        <div className="flex items-center gap-6 text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
          <span className="hidden md:inline">Market Insight</span>
          <span className="hidden sm:inline">Historical Data</span>
          <div className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full border border-teal-100 text-[10px] font-bold">Live Engine</div>
        </div>
      </header>

      {/* Main Workspace Body Context */}
      <main id="app-workspace" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Error notification banner */}
        {errorMsg && (
          <div id="error-status" className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3 shadow-2xs">
            <AlertTriangle className="w-5 h-5 text-rose-650 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-bold text-rose-900 font-heading">Pricing Analysis Aborted</h4>
              <p className="text-xs text-rose-700 leading-relaxed font-sans mt-0.5">
                {errorMsg}
              </p>
              {errorMsg.toLowerCase().includes('gemini_api_key') && (
                <div className="mt-3 text-xs bg-white/70 border border-rose-200/50 p-2.5 rounded-lg text-rose-950 font-sans leading-relaxed">
                  <strong>How to configure:</strong> Open the <strong>Settings &gt; Secrets</strong> tab of your Google AI Studio workspace UI and make sure you configure your <code>GEMINI_API_KEY</code> properly there. Next, trigger another analysis of the listing parameters below.
                </div>
              )}
            </div>
            <button
              id="btn-dismiss-error"
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-semibold text-rose-700 hover:underline px-2 py-0.5"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Master dual column grid responsive layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left panel: form variables inputs */}
          <section className="lg:col-span-5 space-y-6">
            <PropertyInputForm onAnalyze={handleTriggerAnalysis} isLoading={isLoading} />
          </section>

          {/* Right panel: predictive target analysis, or waiting splash onboarding */}
          <section className="lg:col-span-7">
            {isLoading ? (
              <div id="loader-panel" className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col justify-center items-center text-center h-full min-h-[450px]">
                <div className="relative mb-6">
                  {/* Rotating loaders */}
                  <div className="w-16 h-16 rounded-full border-4 border-teal-100 border-t-teal-600 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-teal-600 animate-pulse" />
                  </div>
                </div>
                
                <h3 className="font-heading text-lg font-bold text-slate-800">
                  Synthesizing Market Intelligence
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5 font-sans leading-relaxed">
                  Sifting nearby short-term listings, seasonality trends, local holidays, and booking thresholds to deliver price recommendation report...
                </p>

                {/* Micro metrics tracking mock list */}
                <div className="mt-6 w-full max-w-xs space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[10px] text-slate-500 font-mono text-left">
                  <div className="flex justify-between">
                    <span>✓ Resolving Location seasonal trends...</span>
                    <span className="text-teal-600 font-bold">OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span>✓ Checking local occupancy parameters...</span>
                    <span className="text-teal-600 font-bold">Active</span>
                  </div>
                  <div className="flex justify-between text-teal-700 font-semibold animate-pulse">
                    <span>⚡ Simulating supply bounds...</span>
                    <span>Running</span>
                  </div>
                </div>
              </div>
            ) : activeResult && activeInputs ? (
              <AnalysisResultDisplay result={activeResult} inputs={activeInputs} />
            ) : (
              <WaitingState />
            )}
          </section>

        </div>

        {/* Saved property analyses comparison section */}
        <section id="comparisons-collection">
          <HistoryList
            records={historyRecords}
            onSelect={handleSelectRecord}
            onDelete={handleDeleteRecord}
            onClearAll={handleClearAllHistory}
            activeId={activeRecordId}
          />
        </section>

      </main>

      {/* Humble professional clean footer */}
      <footer id="app-footer" className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p className="font-sans">
            &copy; {new Date().getFullYear()} RentIQ Analyst. All rights reserved.
          </p>
          <div className="flex gap-4 font-mono text-[11px]">
            <span>Model: gemini-3.5-flash</span>
            <span>Client State: localStorage Persistent</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
