import { Stethoscope, BookOpen, ArrowRight, AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import { CLINICAL_PRESETS } from '../data/clinicalPresets';
import type { ClinicalPreset, PatientContext } from '../types/interaction';

interface ClinicalContextSidebarProps {
  patientContext: PatientContext;
  onPatientContextChange: (next: PatientContext) => void;
  onStartPresetChat: (preset: ClinicalPreset) => void;
  isSending: boolean;
}

export function ClinicalContextSidebar({
  patientContext,
  onPatientContextChange,
  onStartPresetChat,
  isSending
}: ClinicalContextSidebarProps) {
  return (
    <aside className="flex flex-col gap-5">
      {/* Patient Context */}
      <div
        id="boi-canh"
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Stethoscope className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Bối cảnh bệnh nhân
            </h2>
            <p className="text-xs text-slate-500">
              Tự động gửi kèm trong các lượt hỏi đáp
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
          <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={patientContext.elderly}
              onChange={(e) =>
                onPatientContextChange({ ...patientContext, elderly: e.target.checked })
              }
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>Người cao tuổi (≥ 65 tuổi)</span>
          </label>

          <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={patientContext.renalImpairment}
              onChange={(e) =>
                onPatientContextChange({ ...patientContext, renalImpairment: e.target.checked })
              }
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>Suy giảm chức năng thận</span>
          </label>

          <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={patientContext.hepaticImpairment}
              onChange={(e) =>
                onPatientContextChange({ ...patientContext, hepaticImpairment: e.target.checked })
              }
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>Suy giảm chức năng gan</span>
          </label>
        </div>

        <input
          type="text"
          value={patientContext.notes}
          onChange={(e) =>
            onPatientContextChange({ ...patientContext, notes: e.target.value })
          }
          placeholder="Ghi chú bệnh nền (VD: rung nhĩ, loét dạ dày...)"
          aria-label="Ghi chú lâm sàng bổ sung"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
        />
      </div>

      {/* Clinical Cases */}
      <div
        id="ca-lam-sang"
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3.5"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <BookOpen className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Ca lâm sàng mẫu
            </h2>
            <p className="text-xs text-slate-500">
              Chọn ca mẫu để bắt đầu hội thoại kiểm tra
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {CLINICAL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={isSending}
              onClick={() => onStartPresetChat(preset)}
              className="text-left p-3 rounded-lg border border-slate-200 bg-slate-50/40 hover:bg-teal-50/40 hover:border-teal-300 transition-colors flex flex-col gap-1.5 cursor-pointer disabled:opacity-50 group"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-teal-800">{preset.specialty}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-700 transition-colors shrink-0"
                  aria-hidden="true"
                />
              </div>
              <div className="text-xs font-semibold text-slate-900">{preset.title}</div>
              <div className="text-xs font-mono text-slate-500 truncate">
                {preset.medications.split('\n').join(', ')}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Severity Legend */}
      <div
        id="phan-loai"
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3"
      >
        <h2 className="font-display text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
          Thang phân loại tương tác
        </h2>
        <div className="space-y-2.5 text-xs">
          <div className="flex items-start gap-2">
            <AlertOctagon className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-rose-800">Nghiêm trọng:</span>{' '}
              <span className="text-slate-600">Chống chỉ định hoặc nguy cơ đe dọa tính mạng.</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-amber-800">Trung bình:</span>{' '}
              <span className="text-slate-600">Cần hiệu chỉnh liều, giãn cách giờ uống hoặc theo dõi.</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-sky-800">Nhẹ:</span>{' '}
              <span className="text-slate-600">Ảnh hưởng lâm sàng thấp, lưu ý theo dõi thêm.</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
