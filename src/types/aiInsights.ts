export type ForecastHorizon = 7 | 30;
export type ForecastModelName = 'moving_average' | 'random_forest' | 'xgboost';
export type RecommendationDecision = 'pending' | 'approved' | 'rejected';

export interface DemandForecastPoint {
  dateLabel: string;
  actualUnits: number | null;
  forecastUnits: number | null;
}

export interface ProductForecastSummary {
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  predictedDemand: number;
  suggestedReorderQty: number;
  modelUsed: ForecastModelName;
}

export interface ModelMetricRow {
  model: ForecastModelName;
  label: string;
  mae: number;
  wapePercent: number;
  isSelected: boolean;
  splitNote: string;
}

export interface ShapDriver {
  feature: string;
  impactDirection: 'up' | 'down';
  relativeWeight: number;
  summary: string;
}

export interface LossRiskAlert {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  costPrice: number;
  estimatedFeesAndOverhead: number;
  sellingPrice: number;
  noDiscountPrice: number;
  estimatedMarginPerUnit: number;
  reason: string;
}

export interface AiRecommendation {
  id: string;
  type: 'pricing' | 'discount' | 'purchase' | 'combo';
  title: string;
  productOrBundle: string;
  rationale: string;
  currentValue?: string;
  suggestedValue?: string;
  engineSource: string;
  status: RecommendationDecision;
  createdAt: string;
  decidedAt?: string;
}

export interface AiInsightsPayload {
  forecastSeries: DemandForecastPoint[];
  productForecasts: ProductForecastSummary[];
  modelMetrics: ModelMetricRow[];
  shapDrivers: ShapDriver[];
  lossAlerts: LossRiskAlert[];
  recommendations: AiRecommendation[];
  lastTrainedAt?: string;
}
