import React, { useState } from 'react';
import { MapPin, Home, Bed, Percent, Sparkles, Compass } from 'lucide-react';
import { PropertyInputs } from '../types';

interface PropertyInputFormProps {
  onAnalyze: (inputs: PropertyInputs) => void;
  isLoading: boolean;
}

const PRESET_PLACES = [
  { name: 'Kathmandu, Nepal', type: 'Apartment', bedrooms: 2, occupancy: 75, season: 'Autumn' as const },
  { name: 'Paris, France', type: 'Apartment', bedrooms: 2, occupancy: 85, season: 'Summer' as const },
  { name: 'Aspen, Colorado, USA', type: 'Cabin', bedrooms: 3, occupancy: 90, season: 'Winter' as const },
  { name: 'Tokyo, Japan', type: 'Townhouse', bedrooms: 1, occupancy: 80, season: 'Spring' as const },
  { name: 'Ibiza, Spain', type: 'Villa', bedrooms: 4, occupancy: 95, season: 'Summer' as const },
  { name: 'Bali, Indonesia', type: 'Villa', bedrooms: 3, occupancy: 85, season: 'Summer' as const },
  { name: 'London, UK', type: 'Apartment', bedrooms: 1, occupancy: 70, season: 'Spring' as const },
  { name: 'Sydney, Australia', type: 'House', bedrooms: 3, occupancy: 65, season: 'Summer' as const },
  { name: 'Cairo, Egypt', type: 'Apartment', bedrooms: 2, occupancy: 60, season: 'Autumn' as const },
  { name: 'Cape Town, South Africa', type: 'House', bedrooms: 4, occupancy: 75, season: 'Winter' as const },
  { name: 'Rio de Janeiro, Brazil', type: 'Condo', bedrooms: 2, occupancy: 80, season: 'Summer' as const },
  { name: 'Vancouver, Canada', type: 'Condo', bedrooms: 2, occupancy: 85, season: 'Summer' as const },
];

export default function PropertyInputForm({ onAnalyze, isLoading }: PropertyInputFormProps) {
  const [location, setLocation] = useState('');
  const [season, setSeason] = useState<'Summer' | 'Winter' | 'Spring' | 'Autumn'>('Summer');
  const [occupancy, setOccupancy] = useState<number>(65);
  const [propertyType, setPropertyType] = useState('Apartment');
  const [bedrooms, setBedrooms] = useState<number>(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;
    onAnalyze({
      location: location.trim(),
      season,
      occupancy,
      propertyType,
      bedrooms,
    });
  };

  const applyPreset = (preset: typeof PRESET_PLACES[0]) => {
    setLocation(preset.name);
    setSeason(preset.season);
    setOccupancy(preset.occupancy);
    setPropertyType(preset.type);
    setBedrooms(preset.bedrooms);
  };

  const PROPERTY_TYPES = [
    { value: 'Apartment', label: 'Apartment' },
    { value: 'Villa', label: 'Villa' },
    { value: 'Cabin', label: 'Cabin' },
    { value: 'House', label: 'Single Family House' },
    { value: 'Condo', label: 'Condominium' },
    { value: 'Townhouse', label: 'Townhouse' },
    { value: 'Loft', label: 'Loft / Studio' },
  ];

  return (
    <div id="property-input-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-heading text-sm font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <Compass className="w-4 h-4 text-teal-650 text-teal-600" />
            Property Parameters
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">Provide listing parameters to calculate short-term performance</p>
        </div>
        <span className="bg-teal-50 text-teal-700 text-[9px] uppercase font-bold tracking-widest px-2 py-1 rounded">
          Live Engine
        </span>
      </div>

      {/* Preset Suggestions */}
      <div className="mb-6">
        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
          Select A Worldwide Preset (Any Location/Country Supported)
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESET_PLACES.map((preset) => (
            <button
              key={preset.name}
              id={`preset-${preset.name.replace(/\s+/g, '-').toLowerCase()}`}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-[11px] font-semibold bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 text-slate-750 text-slate-700 px-3 py-2 rounded transition-all text-left font-sans uppercase tracking-wider"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Location input */}
        <div className="space-y-1.5">
          <label htmlFor="location-input" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-slate-400" />
            Location (Any City, State, or Country globally)
          </label>
          <input
            id="location-input"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Type any location in the world (e.g. Kyoto, Thamel Kathmandu, Pokhara, Berlin, Tokyo...)"
            className="w-full text-sm bg-slate-50 border border-slate-200 rounded px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-700 font-medium placeholder-slate-450 font-sans"
          />
        </div>

        {/* Dual grid for Property Type and Bedrooms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="property-type" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Home className="w-4 h-4 text-slate-400" />
              Property Type
            </label>
            <select
              id="property-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded px-3 py-2.5 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 font-sans"
            >
              {PROPERTY_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label id="bedrooms-label" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Bed className="w-4 h-4 text-slate-400" />
              Bedrooms
            </label>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded px-3 py-1">
              <button
                id="bedroom-desc"
                type="button"
                disabled={bedrooms <= 1}
                onClick={() => setBedrooms(prev => prev - 1)}
                className="w-8 h-8 rounded bg-white hover:bg-slate-200 text-slate-750 text-slate-700 font-bold text-center flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span id="bedrooms-count" className="flex-1 text-center font-bold text-slate-800 text-xs uppercase tracking-wider">
                {bedrooms} {bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
              </span>
              <button
                id="bedroom-inc"
                type="button"
                disabled={bedrooms >= 15}
                onClick={() => setBedrooms(prev => prev + 1)}
                className="w-8 h-8 rounded bg-white hover:bg-slate-200 text-slate-755 text-slate-700 font-bold text-center flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Season Selector card-like buttons */}
        <div className="space-y-2">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">Target Season</label>
          <div className="grid grid-cols-4 gap-2">
            {(['Summer', 'Winter', 'Spring', 'Autumn'] as const).map((s) => {
              const bgColors = 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100';
              const activeBg = 'bg-slate-900 text-white border-slate-900';

              const isSelected = season === s;

              return (
                <button
                  key={s}
                  id={`season-button-${s.toLowerCase()}`}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`text-[11px] font-bold py-3 border rounded uppercase tracking-widest transition-all ${
                    isSelected ? activeBg : bgColors
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Occupancy rate slider */}
        <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-150 border-slate-200">
          <div className="flex justify-between items-center">
            <label htmlFor="occupancy-slider" className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-teal-650 text-teal-650" />
              Current Area Occupancy Rate
            </label>
            <span id="occupancy-val" className="text-sm font-bold text-teal-650 text-teal-650">{occupancy}%</span>
          </div>
          <input
            id="occupancy-slider"
            type="range"
            min="0"
            max="100"
            step="5"
            value={occupancy}
            onChange={(e) => setOccupancy(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
          <div className="flex justify-between text-[10px] text-slate-405 text-slate-400 font-mono">
            <span>0% (Empty)</span>
            <span>50% (Modest)</span>
            <span>100% (High Demand)</span>
          </div>
        </div>

        {/* Submit button */}
        <button
          id="btn-trigger-analysis"
          type="submit"
          disabled={isLoading || !location.trim()}
          className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-slate-900 text-white font-bold text-xs uppercase tracking-widest py-3 rounded hover:bg-slate-800 active:bg-slate-950 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sifting Market Intelligence...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Calibrate Rental Price
            </>
          )}
        </button>
      </form>
    </div>
  );
}
