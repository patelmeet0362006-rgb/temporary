import { apiClient, assertBackendConfigured } from './api';
import type {
  AiInsightsPayload,
  AiRecommendation,
  ForecastHorizon,
  RecommendationDecision,
} from '../types/aiInsights';

export async function fetchAiInsights(horizon: ForecastHorizon): Promise<AiInsightsPayload> {
  assertBackendConfigured('Loading AI insights');
  const { data } = await apiClient.get<AiInsightsPayload>('/api/ai/insights', {
    params: { horizon },
  });
  return data;
}

export async function submitRecommendationDecision(
  recommendationId: string,
  decision: Exclude<RecommendationDecision, 'pending'>,
  note?: string
): Promise<AiRecommendation> {
  assertBackendConfigured('Submitting owner decision');
  const { data } = await apiClient.post<AiRecommendation>(
    `/api/ai/recommendations/${recommendationId}/decision`,
    { decision, note }
  );
  return data;
}
