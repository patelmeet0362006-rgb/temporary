import { ArrowRight, LineChart } from 'lucide-react';
import type { UserRole } from '../../types/dashboard';
import { Card } from '../ui/Card';

interface AiSummaryPanelProps {
  connected: boolean;
  role: UserRole;
  onOpenAiInsights: () => void;
}

const AI_MODULES = [
  '7-day and 30-day demand forecast (estimate)',
  'Loss & negative-margin risk alerts',
  'Price comparison with vs without discount',
  'Combo offers & SHAP reason factors',
];

export function AiSummaryPanel({ connected, role, onOpenAiInsights }: AiSummaryPanelProps) {
  return (
    <Card className="p-5 flex flex-col justify-between border-[#DED6EE]">
      <div>
        <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-[#E2E4E9]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[6px] bg-[#F4F1FA] border border-[#DED6EE] text-[#5B4394] flex items-center justify-center shrink-0">
              <LineChart className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-[#161920]">AI Insights</h2>
              <p className="text-[12px] text-[#5C6470]">Forecast &amp; pricing engine</p>
            </div>
          </div>
        </div>

        <div className="mt-4 bg-[#F4F1FA] border border-[#DED6EE] rounded-[6px] p-3.5">
          <div className="text-[13px] font-medium text-[#4A357A]">
            {connected ? 'Forecasts available' : 'Awaiting sales history'}
          </div>
          <p className="text-[12px] text-[#343942] mt-1 leading-relaxed">
            Forecasts and recommendations appear once sufficient sales history is available. All projections are statistical estimates, not guaranteed profit.
          </p>
        </div>

        <div className="mt-4">
          <div className="text-[12px] font-medium text-[#161920] mb-2">
            Available capabilities
          </div>
          <ul className="space-y-1.5 text-[12px] text-[#5C6470]">
            {AI_MODULES.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-[#5B4394] font-semibold leading-[18px]" aria-hidden="true">
                  &ndash;
                </span>
                <span className="leading-[18px]">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E2E4E9] text-[12px] text-[#5C6470]">
          {role === 'owner'
            ? 'Owner permission active: price and purchase suggestions require your approval.'
            : 'Cashier view: price and purchase approvals are restricted to the Shop Owner.'}
        </div>
      </div>

      <div className="pt-3.5 border-t border-[#E2E4E9] mt-4">
        <button
          type="button"
          onClick={onOpenAiInsights}
          className="w-full inline-flex items-center justify-between text-[13px] font-medium text-[#5B4394] hover:text-[#4A357A] py-1 cursor-pointer transition-colors"
        >
          <span>Open AI Insights</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}
