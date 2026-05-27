/**
 * Property listing analysis inputs
 */
export interface PropertyInputs {
  location: string;
  season: 'Summer' | 'Winter' | 'Spring' | 'Autumn';
  occupancy: number; // custom occupancy rate %
  propertyType: string; // townhouse, villa, cabin, apartment, loft, etc.
  bedrooms: number;
}

/**
 * Analyst response schema
 */
export interface PricingResult {
  suggested_price: string;
  suggested_price_usd: string;
  suggested_price_npr: string;
  suggested_price_local: string;
  price_range: string;
  price_range_usd: string;
  price_range_npr: string;
  price_range_local: string;
  confidence: 'High' | 'Medium' | 'Low' | string;
  reasoning: string;
  tips: string[];
  data_sources: string[];
  nearby_properties: {
    name: string;
    type: string;
    source: string;
    estimated_nightly_price: string;
    occupancy_status: string;
    direct_url: string;
  }[];
}

/**
 * Historical record of a pricing analysis
 */
export interface AnalysisRecord {
  id: string;
  createdAt: string;
  inputs: PropertyInputs;
  result: PricingResult;
}
