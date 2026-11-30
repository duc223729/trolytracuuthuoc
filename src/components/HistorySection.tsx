import { History, Trash2, ArrowUpRight } from 'lucide-react';
import type { HistoryEntry } from '../types/interaction';

interface HistorySectionProps {
  history: HistoryEntry[];
  onSelectEntry: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
}

export function HistorySection({
  history,
  onSelectEntry,
  onClearHistory
}: HistorySectionProps) {
  return (
    <section
      id="lich-su"
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <History className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Lịch sử tra cứu gần đây
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lưu cục bộ trên trình duyệt để sinh viên ôn tập và đối chiếu lại các đơn thuốc đã phân tích.
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 bg-slate-50 hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Xóa lịch sử
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-slate-500 py-2">
          Chưa có phiên tra cứu nào được lưu. Kết quả sau mỗi lần nhấn Phân tích sẽ tự động xuất hiện tại đây.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {history.map((entry) => {
            const severe = entry.result.interactions.filter(
              (i) => i.severity === 'Nghiêm trọng'
            ).length;
            const moderate = entry.result.interactions.filter(
              (i) => i.severity === 'Trung bình'
            ).length;
            const medsPreview = entry.medicationsInput
              .split(/[\n,;]+/)
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 4)
              .join(', ');

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectEntry(entry)}
                className="text-left p-4 rounded-lg border border-slate-200 hover:border-teal-600 hover:bg-slate-50/70 transition-colors flex flex-col justify-between gap-3 cursor-pointer group"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      {new Date(entry.createdAt).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-700 transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm font-medium text-slate-900 line-clamp-2">
                    {medsPreview}
                  </p>
                </div>

                <div className="text-xs font-mono tabular-nums text-slate-600 flex items-center gap-2">
                  <span>{entry.result.interactions.length} tương tác</span>
                  {severe > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-rose-700 font-semibold">{severe} nghiêm trọng</span>
                    </>
                  )}
                  {moderate > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700">{moderate} TB</span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
