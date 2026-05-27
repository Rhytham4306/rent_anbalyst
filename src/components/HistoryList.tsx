import { Trash2, History, ArrowRight, DollarSign, Bed, Calendar } from 'lucide-react';
import { AnalysisRecord } from '../types';

interface HistoryListProps {
  records: AnalysisRecord[];
  onSelect: (record: AnalysisRecord) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  activeId?: string;
}

export default function HistoryList({ records, onSelect, onDelete, onClearAll, activeId }: HistoryListProps) {
  if (records.length === 0) {
    return null; // Don't show if there are no records
  }

  return (
    <div id="historical-comparisons-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <History className="w-4.5 h-4.5 text-teal-600" />
          <h3 className="font-heading text-xs font-bold text-slate-800 uppercase tracking-widest">
            Saved Comparative Analyses ({records.length})
          </h3>
        </div>
        <button
          id="btn-clear-history"
          type="button"
          onClick={onClearAll}
          className="text-[10px] tracking-widest uppercase text-rose-600 hover:text-rose-800 hover:underline font-bold font-sans"
        >
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {records.map((record) => {
          const isActive = record.id === activeId;
          return (
            <div
              key={record.id}
              id={`history-entry-${record.id}`}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                isActive
                  ? 'bg-teal-50/30 border-teal-500 ring-2 ring-teal-505/10 shadow-3xs'
                  : 'bg-slate-50/40 hover:bg-slate-50 border-slate-200 hover:border-slate-300 shadow-2xs'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-2.5">
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(record.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>

                  <button
                    id={`btn-delete-${record.id}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(record.id);
                    }}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Listing metadata */}
                <h4 className="font-heading font-bold text-slate-800 text-sm truncate uppercase tracking-wider" title={record.inputs.location}>
                  {record.inputs.location}
                </h4>

                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[11px] text-slate-500 font-sans uppercase tracking-wider">
                  <span className="flex items-center gap-1 font-medium">
                    <Bed className="w-3.5 h-3.5 text-slate-400" />
                    {record.inputs.bedrooms} BR {record.inputs.propertyType}
                  </span>
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {record.inputs.season}
                  </span>
                  <span className="font-semibold text-teal-605 text-teal-600">
                    {record.inputs.occupancy}% Occupancy
                  </span>
                </div>
              </div>

              {/* Price target section */}
              <div className="mt-4 pt-3 border-t border-slate-150/50 flex justify-between items-center bg-transparent gap-2">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-bold">Suggested rates</span>
                  <div className="font-sans flex flex-col gap-0.5 mt-1">
                    <span className="font-heading font-bold text-sm text-slate-800">
                      {record.result.suggested_price_local || record.result.suggested_price} <span className="text-[9px] text-slate-400 font-normal font-mono uppercase">Local</span>
                    </span>
                    <span className="font-heading font-medium text-[11px] text-slate-600">
                      {record.result.suggested_price_usd} <span className="text-[9px] text-slate-400 font-normal font-mono uppercase">USD</span>
                    </span>
                    <span className="font-heading font-semibold text-[11px] text-teal-605 text-teal-600">
                      {record.result.suggested_price_npr} <span className="text-[9px] text-teal-500 font-normal font-mono uppercase">NPR</span>
                    </span>
                  </div>
                </div>

                <button
                  id={`btn-recall-${record.id}`}
                  type="button"
                  onClick={() => onSelect(record)}
                  className="bg-white border border-slate-200 hover:border-slate-300 font-sans text-[10px] font-bold text-slate-700 px-3 py-1.5 rounded uppercase tracking-widest flex items-center gap-1 shadow-3xs transition-all"
                >
                  Recall Details <ArrowRight className="w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
