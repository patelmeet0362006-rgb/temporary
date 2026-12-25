import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import {
  AlertTriangle,
  Check,
  Info,
  Lock,
  RefreshCw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Line } from 'react-chartjs-2';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AI_TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import {
  ReadOnlyRoleBanner,
  SuccessBanner,
} from '../components/ui/PageChrome';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { ListSkeleton, PanelSkeleton } from '../components/ui/LoadingStates';
import { StatusLabel } from '../components/ui/StatusLabel';
import { useAuth } from '../context/auth-context';
import {
  fetchAiInsights,
  submitRecommendationDecision,
} from '../services/aiInsightsService';
import { isBackendConfigured } from '../services/api';
import type {
  AiInsightsPayload,
  ForecastHorizon,
} from '../types/aiInsights';
import { formatINR } from '../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);
ChartJS.defaults.font.family = "Inter, ui-sans-serif, system-ui, sans-serif";

type AiTab = 'forecasts' | 'pricing' | 'approvals' | 'models';

export function AiInsightsPage() {
  const reduceMotion = useReducedMotion();
  const { effectiveRole } = useAuth();
  const isOwner = effectiveRole === 'owner';

  const [activeTab, setActiveTab] = useState<AiTab>('forecasts');
  const [horizon, setHorizon] = useState<ForecastHorizon>(7);
  const [data, setData] = useState<AiInsightsPayload | null>(null);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadInsights = useCallback(async () => {
    setActionError(null);
    if (!isBackendConfigured) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchAiInsights(horizon);
      setData(payload);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Unable to load AI insights.');
    } finally {
      setLoading(false);
    }
  }, [horizon]);

  useEffect(() => {
    void loadInsights();
  }, [loadInsights]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const handleDecision = async (id: string, decision: 'approved' | 'rejected') => {
    if (!isOwner || actionId) return;
    setActionId(id);
    setActionError(null);
    setNotice(null);
    try {
      const updated = await submitRecommendationDecision(id, decision);
      setData((prev) =>
        prev
          ? {
              ...prev,
              recommendations: prev.recommendations.map((rec) =>
                rec.id === updated.id ? updated : rec
              ),
            }
          : prev
      );
      setNotice(
        decision === 'approved'
          ? `Recommendation "${updated.title}" approved by Owner.`
          : `Recommendation "${updated.title}" rejected by Owner.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "We couldn't save that decision. Please try again."
      );
    } finally {
      setActionId(null);
    }
  };

  const chartData = useMemo(
    () => ({
      labels: data?.forecastSeries.map((p) => p.dateLabel) ?? [],
      datasets: [
        {
          label: 'Historical Sales (Units)',
          data: data?.forecastSeries.map((p) => p.actualUnits) ?? [],
          borderColor: '#7D2435',
          backgroundColor: '#7D2435',
          borderWidth: 2,
          tension: 0.25,
          pointRadius: 2.5,
        },
        {
          label: `Estimated Demand (${horizon}d)`,
          data: data?.forecastSeries.map((p) => p.forecastUnits) ?? [],
          borderColor: '#6B5220',
          backgroundColor: '#6B5220',
          borderDash: [6, 4],
          borderWidth: 2,
          tension: 0.25,
          pointRadius: 3,
        },
      ],
    }),
    [data, horizon]
  );

  const chartOptions: ChartOptions<'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      animation: reduceMotion ? false : { duration: 600, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { boxWidth: 10, boxHeight: 10, color: '#4A3B3F', font: { size: 12 } },
        },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#6E5C60', font: { size: 11 } } },
        y: { grid: { color: '#F0E7DB' }, ticks: { color: '#6E5C60', font: { size: 11 } } },
      },
    }),
    [reduceMotion]
  );

  const pendingCount = data?.recommendations.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <div className="space-y-5">
      {/* Header with champagne AI identity */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B5220] mb-1">
            AI Decision Support
          </div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            AI Insights &amp; Forecasts
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Demand estimates, loss-risk warnings, pricing comparisons, combo suggestions, and owner approvals.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center p-0.5 bg-[#F7EFE1] border border-[#E2D1B2] rounded-[6px]">
            {([7, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setHorizon(days)}
                className={`px-3 py-1 text-[12px] font-medium rounded-[4px] cursor-pointer ${
                  horizon === days
                    ? 'bg-[#6B5220] text-white'
                    : 'text-[#6B5220] hover:bg-white/70'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={() => void loadInsights()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Estimates disclaimer (strict PDF rule) */}
      <div className="bg-[#FBF5EA] border border-[#E2D1B2] rounded-[8px] px-4 py-3 flex items-start gap-2.5 text-[12px] text-[#57421A]">
        <Info className="w-4 h-4 text-[#6B5220] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Estimates only — not guaranteed profit.</strong> All forecasts and pricing or purchase suggestions are statistical model outputs visually separated from actual business records.{' '}
          <strong className="font-semibold">Shop Owner approval is required</strong> before any price, discount, combo, or reorder change takes effect.
        </p>
      </div>

      {!isOwner && (
        <ReadOnlyRoleBanner message="You can inspect AI forecasts and alerts, but approving or rejecting pricing, discount, combo, or purchase recommendations requires Shop Owner permission." />
      )}

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      {actionError && (
        <div
          role="alert"
          className="bg-danger-soft border border-danger-border rounded-[8px] px-4 py-3 flex items-start justify-between gap-3 text-[13px] text-danger"
        >
          <span className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {actionError}
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="p-1 rounded-[5px] hover:bg-danger-border/40 cursor-pointer"
            aria-label="Dismiss error message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {error && (
        <ErrorState title="Unable to load AI insights" description={error} onRetry={() => void loadInsights()} />
      )}

      {loading && !error && (
        <div className="space-y-5">
          <PanelSkeleton label="Loading AI insights" />
          <ListSkeleton label="Loading forecast details" rows={4} toolbar={false} />
        </div>
      )}

      {!loading && !error && (
        <>
      {/* Tabs */}
      <div className="border-b border-[#E8DDD0] flex items-center gap-6 overflow-x-auto">
        {([
          { key: 'forecasts', label: 'Demand Forecasts' },
          { key: 'pricing', label: 'Loss Risk & Pricing' },
          { key: 'approvals', label: isBackendConfigured ? `Owner Approvals (${pendingCount})` : 'Owner Approvals' },
          { key: 'models', label: 'Model Metrics & Drivers' },
        ] as const).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-[13px] font-medium border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'border-[#6B5220] text-[#6B5220]'
                  : 'border-transparent text-[#6E5C60] hover:text-[#7D2435]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Forecasts */}
      {activeTab === 'forecasts' && (
        <div className="space-y-5">
          <Card className="p-5 border-[#E2D1B2]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#7D2435]">
                  {horizon}-Day Demand Estimate
                </h2>
                <p className="text-[12px] text-[#6E5C60] mt-0.5">
                  Compares historical sales against model-estimated future demand.
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#6B5220]">
                {data?.lastTrainedAt ? `Last updated: ${data.lastTrainedAt}` : 'Awaiting sales history'}
              </span>
            </div>

            {!data || data.forecastSeries.length === 0 ? (
              <div className="h-[240px] border border-dashed border-[#D9C5A2] rounded-[8px] flex items-center justify-center bg-[#FDFAF4]">
                <EmptyState
                  title="No forecast data available"
                  description="Once sufficient sales history is available, 7-day and 30-day demand curves will appear here."
                />
              </div>
            ) : (
              <div className="h-[290px]">
                <Line data={chartData} options={chartOptions} />
              </div>
            )}
          </Card>

          <Card className="overflow-hidden border-[#E2D1B2]">
            <div className="px-5 py-4 border-b border-[#E8DDD0]">
              <h2 className="text-[15px] font-semibold text-[#7D2435]">Product Demand &amp; Reorder Estimates</h2>
            </div>
            {!data || data.productForecasts.length === 0 ? (
              <EmptyState
                title="No SKU forecasts yet"
                description="Estimated SKU demand and suggested reorder quantities will appear here once sufficient sales history is available."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={AI_TABLE_HEAD_ROW_CLASS}>
                      <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Product</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Current Stock</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">{horizon}d Estimate</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Suggested Reorder</th>
                      <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Model</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                    {data.productForecasts.map((row) => (
                      <tr key={row.productId}>
                        <td className="py-3 px-4 sm:px-5">
                          <div className="font-medium text-[#7D2435]">{row.productName}</div>
                          <div className="font-[var(--font-mono)] text-[11px] text-[#6E5C60]">{row.sku}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{row.currentStock}</td>
                        <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums text-[#6B5220] font-medium">
                          {row.predictedDemand}
                        </td>
                        <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{row.suggestedReorderQty}</td>
                        <td className="py-3 px-4 sm:px-5 text-[#6E5C60] capitalize">
                          {row.modelUsed.replace('_', ' ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Tab 2: Loss Risk & Pricing */}
      {activeTab === 'pricing' && (
        <Card className="overflow-hidden border-[#E2D1B2]">
          <div className="px-5 py-4 border-b border-[#E8DDD0]">
            <h2 className="text-[15px] font-semibold text-[#7D2435]">Loss-Risk &amp; Discount Comparison</h2>
            <p className="text-[12px] text-[#6E5C60] mt-0.5">
              Compares selling price, no-discount baseline, purchase cost, fees, and operating overhead to flag negative margins.
            </p>
          </div>
          {!data || data.lossAlerts.length === 0 ? (
            <EmptyState
              title="No loss-risk alerts loaded"
              description="Cost price, fees, expenses, and discounts are evaluated here to flag loss-making SKUs."
            />
          ) : (
            <div className="divide-y divide-[#F0E7DB]">
              {data.lossAlerts.map((alert) => (
                <div key={alert.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-[#A62E37] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#7D2435]">
                        {alert.productName}{' '}
                        <span className="font-[var(--font-mono)] text-[11px] font-normal text-[#6E5C60]">
                          {alert.sku}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#6E5C60] mt-0.5">{alert.reason}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px] shrink-0">
                    <div>
                      <div className="text-[#9A888C]">Cost + Fees</div>
                      <div className="font-[var(--font-mono)] tabular-nums text-[#7D2435]">
                        {formatINR(alert.costPrice + alert.estimatedFeesAndOverhead, true)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#9A888C]">Current Price</div>
                      <div className="font-[var(--font-mono)] tabular-nums text-[#A62E37] font-medium">
                        {formatINR(alert.sellingPrice, true)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#9A888C]">No-Discount Price</div>
                      <div className="font-[var(--font-mono)] tabular-nums text-[#7D2435]">
                        {formatINR(alert.noDiscountPrice, true)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#9A888C]">Est. Margin</div>
                      <div className="font-[var(--font-mono)] tabular-nums font-semibold text-[#A62E37]">
                        {formatINR(alert.estimatedMarginPerUnit, true)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tab 3: Owner Approvals (Pricing, Purchase PuLP, Combo Apriori) */}
      {activeTab === 'approvals' && (
        <Card className="overflow-hidden border-[#E2D1B2]">
          <div className="px-5 py-4 border-b border-[#E8DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold text-[#7D2435]">Recommendation Approval Queue</h2>
              <p className="text-[12px] text-[#6E5C60] mt-0.5">
                Includes price adjustments, discount controls, budget-optimized purchase plans (PuLP), and combo offers (Apriori / mlxtend).
              </p>
            </div>
            {!isOwner && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6E5C60]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Owner approval locked
              </span>
            )}
          </div>

          {!data || data.recommendations.length === 0 ? (
            <EmptyState
              title="No pending recommendations"
              description="Actionable pricing, purchase budget, and combo offer suggestions will appear here for Shop Owner approval once generated from sales history."
            />
          ) : (
            <div className="divide-y divide-[#F0E7DB]">
              {data.recommendations.map((rec) => (
                <div key={rec.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-semibold capitalize text-[#6B5220]">
                        {rec.type}
                      </span>
                      <span className="text-[#D8C7AE]">&middot;</span>
                      <span className="text-[11px] text-[#6E5C60]">{rec.engineSource}</span>
                    </div>
                    <h3 className="text-[14px] font-semibold text-[#7D2435]">{rec.title}</h3>
                    <p className="text-[12px] text-[#6E5C60] leading-relaxed">{rec.rationale}</p>
                    {(rec.currentValue || rec.suggestedValue) && (
                      <div className="text-[12px] font-[var(--font-mono)] text-[#4A3B3F] pt-1">
                        {rec.currentValue && <span>Current: {rec.currentValue}</span>}
                        {rec.currentValue && rec.suggestedValue && <span className="mx-2 text-[#A69497]">→</span>}
                        {rec.suggestedValue && (
                          <span className="text-[#6B5220] font-medium">Suggested: {rec.suggestedValue}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {rec.status === 'pending' ? (
                      <>
                        <Button
                          variant="ai"
                          size="sm"
                          disabled={!isOwner}
                          loading={actionId === rec.id}
                          onClick={() => void handleDecision(rec.id, 'approved')}
                          title={isOwner ? 'Approve recommendation' : 'Shop Owner approval required'}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!isOwner}
                          loading={actionId === rec.id}
                          onClick={() => void handleDecision(rec.id, 'rejected')}
                          title={isOwner ? 'Reject recommendation' : 'Shop Owner approval required'}
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Reject
                        </Button>
                      </>
                    ) : (
                      <StatusLabel
                        tone={rec.status === 'approved' ? 'success' : 'neutral'}
                        label={rec.status === 'approved' ? 'Approved' : 'Rejected'}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tab 4: Model Metrics (MAE, WAPE) & SHAP Drivers */}
      {activeTab === 'models' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="overflow-hidden border-[#E2D1B2]">
            <div className="px-5 py-4 border-b border-[#E8DDD0]">
              <h2 className="text-[15px] font-semibold text-[#7D2435]">Model Evaluation (MAE &amp; WAPE)</h2>
              <p className="text-[12px] text-[#6E5C60] mt-0.5">
                Compares Moving Average, Random Forest, and XGBoost on 18-month train, 3-month validation, and 3-month final test splits.
              </p>
            </div>
            {!data || data.modelMetrics.length === 0 ? (
              <EmptyState
                title="No evaluation metrics yet"
                description="Updated models only replace the active model when they outperform it on MAE and WAPE accuracy metrics."
              />
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={AI_TABLE_HEAD_ROW_CLASS}>
                    <th className="py-2.5 px-4 whitespace-nowrap">Model</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">MAE</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">WAPE</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                  {data.modelMetrics.map((m) => (
                    <tr key={m.model}>
                      <td className="py-3 px-4 font-medium text-[#7D2435]">{m.label}</td>
                      <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{m.mae.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{m.wapePercent.toFixed(1)}%</td>
                      <td className="py-3 px-4">
                        {m.isSelected ? (
                          <StatusLabel tone="success" label="Active" />
                        ) : (
                          <span className="text-[12px] text-[#9A888C]">Benchmark</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card className="overflow-hidden border-[#E2D1B2]">
            <div className="px-5 py-4 border-b border-[#E8DDD0]">
              <h2 className="text-[15px] font-semibold text-[#7D2435]">Key Forecast Drivers (SHAP)</h2>
              <p className="text-[12px] text-[#6E5C60] mt-0.5">
                Explains which historical signals pushed demand estimates higher or lower.
              </p>
            </div>
            {!data || data.shapDrivers.length === 0 ? (
              <EmptyState
                title="No SHAP explanations available"
                description="Feature importance explanations appear here once demand forecasts are generated."
              />
            ) : (
              <div className="divide-y divide-[#F0E7DB]">
                {data.shapDrivers.map((d) => (
                  <div key={d.feature} className="p-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      {d.impactDirection === 'up' ? (
                        <TrendingUp className="w-4 h-4 text-[#1F6B4A] shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-[#8A5A12] shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div>
                        <div className="text-[13px] font-medium text-[#7D2435]">{d.feature}</div>
                        <div className="text-[12px] text-[#6E5C60] mt-0.5">{d.summary}</div>
                      </div>
                    </div>
                    <span className="font-[var(--font-mono)] text-[12px] text-[#6B5220] tabular-nums shrink-0">
                      {(d.relativeWeight * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

        </>
      )}

      {/* Honest policy reminder */}
      <div className="text-[11px] text-[#9A888C] flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          Forecasts are based on past sales trends and seasonality. External demand shifts cannot be guaranteed.
        </span>
      </div>
    </div>
  );
}
