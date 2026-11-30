import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle2,
  ShieldAlert,
  RotateCcw,
  FlaskConical,
  ClipboardList
} from 'lucide-react';
import type { AnalysisResult, DrugInteraction, InteractionSeverity } from '../types/interaction';

interface AnalysisResultViewProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const SEVERITY_META: Record<
  InteractionSeverity,
  {
    label: string;
    containerClass: string;
    badgeClass: string;
    icon: typeof AlertOctagon;
  }
> = {
  'Nghiêm trọng': {
    label: 'Nghiêm trọng',
    containerClass: 'border-rose-200 bg-white',
    badgeClass: 'text-rose-800 bg-rose-50 border border-rose-200',
    icon: AlertOctagon
  },
  'Trung bình': {
    label: 'Trung bình',
    containerClass: 'border-amber-200 bg-white',
    badgeClass: 'text-amber-800 bg-amber-50 border border-amber-200',
    icon: AlertTriangle
  },
  'Nhẹ': {
    label: 'Nhẹ',
    containerClass: 'border-sky-200 bg-white',
    badgeClass: 'text-sky-800 bg-sky-50 border border-sky-200',
    icon: Info
  }
};

export function AnalysisResultView({
  result,
  isLoading,
  error,
  onRetry
}: AnalysisResultViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'all' | InteractionSeverity>('all');

  useEffect(() => {
    setSeverityFilter('all');
  }, [result?.analyzedAt]);

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col gap-6"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <FlaskConical className="w-5 h-5 text-teal-700 animate-pulse" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Dược sĩ lâm sàng đang phân tích đơn thuốc
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Đang chuẩn hóa hoạt chất, đối chiếu đường chuyển hóa CYP450, P-gp và tương tác dược lực học...
            </p>
          </div>
        </div>

        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-3 gap-4">
            <div className="h-20 bg-slate-100 rounded-lg" />
            <div className="h-20 bg-slate-100 rounded-lg" />
            <div className="h-20 bg-slate-100 rounded-lg" />
          </div>
          <div className="h-36 bg-slate-100 rounded-lg" />
          <div className="h-36 bg-slate-100 rounded-lg" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="bg-white border border-rose-200 rounded-xl p-6 sm:p-8 flex flex-col items-start gap-4"
      >
        <div className="flex items-center gap-2.5 text-rose-800">
          <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold">Không thể hoàn tất phân tích</h2>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Thử phân tích lại
        </button>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col gap-8">
        <div className="border-b border-slate-100 pb-6">
          <p className="text-xs font-mono text-teal-700 font-medium mb-2">
            HỆ THỐNG HỖ TRỢ QUYẾT ĐỊNH DƯỢC LÂM SÀNG
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 text-balance max-w-2xl">
            Kiểm tra tương tác thuốc theo cơ chế dược động học &amp; dược lực học
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-2xl">
            Nhập danh sách các thuốc bệnh nhân đang sử dụng ở cột bên trái hoặc chọn một ca lâm sàng mẫu, sau đó nhấn{' '}
            <strong className="font-semibold text-slate-900">Phân tích</strong>. Trợ lý AI sẽ đóng vai trò dược sĩ lâm sàng để rà soát cặp tương tác tiềm ẩn, giải thích cơ chế ngắn gọn và đề xuất hướng theo dõi.
          </p>
        </div>

        <div id="phan-loai" className="flex flex-col gap-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Tiêu chuẩn phân loại mức độ nghiêm trọng
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-rose-200 bg-rose-50/40 flex flex-col gap-2">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800">
                <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Nghiêm trọng</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Chống chỉ định hoặc có nguy cơ đe dọa tính mạng, tổn thương cơ quan nặng. Cần tránh phối hợp hoặc thay thế thuốc ngay.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/40 flex flex-col gap-2">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Trung bình</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Làm thay đổi đáng kể hiệu quả hoặc độc tính. Có thể dùng thận trọng khi cân nhắc lợi ích, điều chỉnh liều hoặc theo dõi sát.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-sky-200 bg-sky-50/40 flex flex-col gap-2">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Nhẹ</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Ít ảnh hưởng trên lâm sàng, thường không cần thay đổi phác đồ nhưng cần nắm cơ chế để theo dõi dấu hiệu bất thường.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-start gap-3 text-xs text-slate-500">
          <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Cảnh báo miễn trừ trách nhiệm y khoa: Công cụ chỉ phục vụ mục đích học tập và tham khảo chuyên môn cho sinh viên Dược, không thay thế quyết định chẩn đoán và kê đơn của bác sĩ hay dược sĩ lâm sàng.
          </p>
        </div>
      </section>
    );
  }

  const severeCount = result.interactions.filter((i) => i.severity === 'Nghiêm trọng').length;
  const moderateCount = result.interactions.filter((i) => i.severity === 'Trung bình').length;
  const minorCount = result.interactions.filter((i) => i.severity === 'Nhẹ').length;

  const filteredInteractions =
    severityFilter === 'all'
      ? result.interactions
      : result.interactions.filter((item) => item.severity === severityFilter);

  return (
    <section aria-live="polite" className="flex flex-col gap-6">
      {/* Clinical Summary Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <span>Báo cáo Dược lâm sàng</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {new Date(result.analyzedAt).toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Kết quả phân tích tương tác thuốc
            </h2>
          </div>

          <div className="flex items-center gap-4 font-mono text-sm tabular-nums shrink-0">
            <div className="text-right">
              <div className="text-xs font-sans text-slate-500">Số thuốc</div>
              <div className="text-lg font-semibold text-slate-900">
                {result.identifiedMedications.length}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div className="text-right">
              <div className="text-xs font-sans text-slate-500">Tương tác</div>
              <div className="text-lg font-semibold text-slate-900">
                {result.interactions.length}
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
            <span className="text-rose-700 font-semibold">{severeCount} Nghiêm trọng</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-amber-700 font-semibold">{moderateCount} Trung bình</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-sky-700 font-semibold">{minorCount} Nhẹ</span>
          </div>

          {result.interactions.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { id: 'all', label: `Tất cả (${result.interactions.length})` },
                  { id: 'Nghiêm trọng', label: `Nghiêm trọng (${severeCount})` },
                  { id: 'Trung bình', label: `Trung bình (${moderateCount})` },
                  { id: 'Nhẹ', label: `Nhẹ (${minorCount})` }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={severityFilter === tab.id}
                  onClick={() => setSeverityFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    severityFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Standardized Medications Table */}
      {result.identifiedMedications.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Hoạt chất &amp; nhóm dược lý nhận diện
            </h3>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {result.identifiedMedications.length} hoạt chất
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-6 w-14">STT</th>
                  <th className="py-2.5 px-4">Tên nhập</th>
                  <th className="py-2.5 px-4">Hoạt chất chuẩn (INN)</th>
                  <th className="py-2.5 px-6">Nhóm dược lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.identifiedMedications.map((med, idx) => (
                  <tr key={`${med.inputName}-${idx}`} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-6 font-mono text-xs tabular-nums text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{med.inputName}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{med.genericName}</td>
                    <td className="py-2.5 px-6 text-slate-700">{med.drugClass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interaction Details */}
      <div className="flex flex-col gap-4">
        <h3 className="font-display text-base font-semibold text-slate-900 px-1">
          Chi tiết tương tác thuốc tiềm ẩn
        </h3>

        {result.interactions.length === 0 ? (
          <div className="bg-white border border-emerald-200 rounded-xl p-6 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="font-semibold text-emerald-900 text-sm">
                Không phát hiện tương tác thuốc có ý nghĩa lâm sàng
              </h4>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Các hoạt chất trong danh sách hiện tại không ghi nhận cặp tương tác dược động học hoặc dược lực học đáng kể. Vẫn cần tuân thủ đúng liều dùng, thời điểm uống thuốc và theo dõi đáp ứng của bệnh nhân.
              </p>
            </div>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
            Không có tương tác nào thuộc mức độ{' '}
            <strong className="font-semibold text-slate-900">{severityFilter}</strong> trong đơn thuốc này.
          </div>
        ) : (
          filteredInteractions.map((interaction: DrugInteraction, index: number) => {
            const meta = SEVERITY_META[interaction.severity] ?? SEVERITY_META['Trung bình'];
            const SeverityIcon = meta.icon;

            return (
              <article
                key={`${interaction.id}-${index}`}
                className={`border rounded-xl p-6 flex flex-col gap-4 ${meta.containerClass}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        {interaction.id || `INT-${String(index + 1).padStart(2, '0')}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{interaction.mechanismType}</span>
                    </div>
                    <h4 className="font-display text-lg font-bold text-slate-900">
                      {interaction.drugs.join(' × ')}
                    </h4>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center ${meta.badgeClass}`}
                  >
                    <SeverityIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Mức độ: {meta.label}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 mb-1">
                      Cơ chế tương tác
                    </dt>
                    <dd className="text-slate-800 leading-relaxed">
                      {interaction.mechanismSummary}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-slate-500 mb-1">
                      Hậu quả lâm sàng
                    </dt>
                    <dd className="text-slate-800 leading-relaxed">
                      {interaction.clinicalEffect}
                    </dd>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <dt className="text-xs font-semibold text-teal-800 mb-1">
                      Khuyến cáo xử trí lâm sàng
                    </dt>
                    <dd className="text-slate-800 leading-relaxed">
                      {interaction.management}
                    </dd>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <dt className="text-xs font-semibold text-slate-500 mb-1">
                      Thông số cần theo dõi
                    </dt>
                    <dd className="text-slate-800 leading-relaxed">
                      {interaction.monitoring}
                    </dd>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* General Regimen Notes */}
      {result.regimenNotes.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-slate-900">
            <ClipboardList className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold">
              Lưu ý thực hành dược lâm sàng
            </h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {result.regimenNotes.map((note, idx) => (
              <li key={idx} className="leading-relaxed">
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Mandatory Medical Disclaimer at the bottom of results */}
      <footer
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="bg-slate-100 border border-slate-300 rounded-xl p-5 flex items-start gap-3.5"
      >
        <ShieldAlert className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-semibold text-slate-900 mb-1">
            Cảnh báo miễn trừ trách nhiệm y khoa
          </p>
          <p>{result.disclaimer}</p>
        </div>
      </footer>
    </section>
  );
}
