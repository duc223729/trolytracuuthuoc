import { BookOpen, ArrowRight } from 'lucide-react';
import { CLINICAL_PRESETS } from '../data/clinicalPresets';
import type { ClinicalPreset } from '../types/interaction';

interface ClinicalPresetsSectionProps {
  onSelectPreset: (preset: ClinicalPreset) => void;
  isLoading: boolean;
}

export function ClinicalPresetsSection({
  onSelectPreset,
  isLoading
}: ClinicalPresetsSectionProps) {
  return (
    <section
      id="ca-lam-sang"
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Ca lâm sàng thực hành cho sinh viên Dược
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chọn một đơn thuốc mẫu để nạp vào bảng kiểm tra và thực hành phân tích cơ chế tương tác.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {CLINICAL_PRESETS.map((preset) => {
          const medList = preset.medications
            .split('\n')
            .map((m) => m.trim())
            .filter(Boolean);

          return (
            <div
              key={preset.id}
              className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-4 bg-slate-50/40 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="font-medium text-teal-800">{preset.specialty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{medList.length} thuốc</span>
                </div>
                <h3 className="font-display text-sm font-semibold text-slate-900 leading-snug">
                  {preset.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {preset.learningPoint}
                </p>
                <p className="text-xs font-mono text-slate-500 pt-1 truncate" title={medList.join(', ')}>
                  {medList.join(', ')}
                </p>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSelectPreset(preset)}
                className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 disabled:opacity-50 border border-teal-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Nạp đơn &amp; Phân tích</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
