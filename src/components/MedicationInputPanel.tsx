import { useState, type FormEvent } from 'react';
import { Plus, X, Loader2, Stethoscope, Trash2 } from 'lucide-react';
import type { PatientContext } from '../types/interaction';

interface MedicationInputPanelProps {
  medicationsText: string;
  onMedicationsTextChange: (value: string) => void;
  parsedMedications: string[];
  patientContext: PatientContext;
  onPatientContextChange: (next: PatientContext) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  validationError: string | null;
}

export function MedicationInputPanel({
  medicationsText,
  onMedicationsTextChange,
  parsedMedications,
  patientContext,
  onPatientContextChange,
  onAnalyze,
  isLoading,
  validationError
}: MedicationInputPanelProps) {
  const [quickDrugInput, setQuickDrugInput] = useState('');

  const handleAddQuickDrug = () => {
    const trimmed = quickDrugInput.trim();
    if (!trimmed) return;
    const nextText = medicationsText.trim()
      ? `${medicationsText.trim()}\n${trimmed}`
      : trimmed;
    onMedicationsTextChange(nextText);
    setQuickDrugInput('');
  };

  const handleRemoveMedicationAt = (indexToRemove: number) => {
    const remaining = parsedMedications.filter((_, idx) => idx !== indexToRemove);
    onMedicationsTextChange(remaining.join('\n'));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <aside
      id="tra-cuu"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Đơn thuốc bệnh nhân
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Nhập danh sách hoạt chất hoặc biệt dược, mỗi thuốc một dòng hoặc cách nhau bằng dấu phẩy.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="medications-textarea"
              className="text-sm font-medium text-slate-800"
            >
              Danh sách các loại thuốc đang dùng
            </label>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {parsedMedications.length} thuốc
            </span>
          </div>

          <textarea
            id="medications-textarea"
            rows={5}
            value={medicationsText}
            onChange={(e) => onMedicationsTextChange(e.target.value)}
            placeholder={'Ví dụ:\nWarfarin 5mg\nAspirin 81mg\nOmeprazole 20mg\nAtorvastatin 20mg'}
            className="w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 transition-colors resize-y"
          />

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={quickDrugInput}
              onChange={(e) => setQuickDrugInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddQuickDrug();
                }
              }}
              placeholder="Thêm nhanh một thuốc (VD: Clarithromycin 500mg)"
              aria-label="Thêm nhanh một thuốc"
              className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            <button
              type="button"
              onClick={handleAddQuickDrug}
              disabled={!quickDrugInput.trim()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Thêm
            </button>
          </div>
        </div>

        {parsedMedications.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Danh sách đã tách ({parsedMedications.length})
              </span>
              <button
                type="button"
                onClick={() => onMedicationsTextChange('')}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-700 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Xóa tất cả
              </button>
            </div>
            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg bg-slate-50/50 max-h-48 overflow-y-auto">
              {parsedMedications.map((med, idx) => (
                <li
                  key={`${med}-${idx}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-slate-800 font-medium truncate">{med}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveMedicationAt(idx)}
                    aria-label={`Xóa ${med}`}
                    className="p-1 text-slate-400 hover:text-rose-700 rounded transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Stethoscope className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
            <span>Bối cảnh lâm sàng bổ sung (tùy chọn)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={patientContext.elderly}
                onChange={(e) =>
                  onPatientContextChange({ ...patientContext, elderly: e.target.checked })
                }
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span className="truncate">Cao tuổi (≥65)</span>
            </label>

            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={patientContext.renalImpairment}
                onChange={(e) =>
                  onPatientContextChange({
                    ...patientContext,
                    renalImpairment: e.target.checked
                  })
                }
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span className="truncate">Suy thận</span>
            </label>

            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={patientContext.hepaticImpairment}
                onChange={(e) =>
                  onPatientContextChange({
                    ...patientContext,
                    hepaticImpairment: e.target.checked
                  })
                }
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span className="truncate">Suy gan</span>
            </label>
          </div>

          <input
            type="text"
            value={patientContext.notes}
            onChange={(e) =>
              onPatientContextChange({ ...patientContext, notes: e.target.value })
            }
            placeholder="Ghi chú thêm (VD: bệnh nền rung nhĩ, đang mang thai...)"
            aria-label="Ghi chú lâm sàng bổ sung"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

        {validationError && (
          <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
            {validationError}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/70 rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Đang phân tích tương tác...</span>
            </>
          ) : (
            <span>Phân tích</span>
          )}
        </button>
      </form>
    </aside>
  );
}
