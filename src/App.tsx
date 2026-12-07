import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { MedicationInputPanel } from './components/MedicationInputPanel';
import { AnalysisResultView } from './components/AnalysisResultView';
import { ClinicalPresetsSection } from './components/ClinicalPresetsSection';
import { HistorySection } from './components/HistorySection';
import { parseMedicationList } from './utils/medications';
import type {
  AnalysisResult,
  ClinicalPreset,
  HistoryEntry,
  PatientContext
} from './types/interaction';

const HISTORY_STORAGE_KEY = 'rxcheck_history_v1';

const DEFAULT_PATIENT_CONTEXT: PatientContext = {
  elderly: false,
  renalImpairment: false,
  hepaticImpairment: false,
  notes: ''
};

export default function App() {
  const [medicationsText, setMedicationsText] = useState<string>('');
  const [patientContext, setPatientContext] = useState<PatientContext>(DEFAULT_PATIENT_CONTEXT);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const parsedMedications = useMemo(
    () => parseMedicationList(medicationsText),
    [medicationsText]
  );

  const runAnalysis = async (
    overrideText?: string,
    overrideContext?: PatientContext
  ) => {
    const targetText = overrideText ?? medicationsText;
    const targetContext = overrideContext ?? patientContext;
    const meds = parseMedicationList(targetText);

    if (meds.length < 2) {
      setValidationError('Vui lòng nhập ít nhất 2 loại thuốc để phân tích tương tác thuốc.');
      return;
    }

    setValidationError(null);
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/analyze-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medications: meds,
          patientContext: targetContext
        })
      });

      const rawBody = await response.text();
      let data: (AnalysisResult & { error?: string }) | null = null;
      if (rawBody) {
        try {
          data = JSON.parse(rawBody) as AnalysisResult & { error?: string };
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Máy chủ phản hồi lỗi (HTTP ${response.status}). Vui lòng thử lại sau ít giây.`
        );
      }

      if (!data) {
        throw new Error('Phản hồi từ máy chủ không đúng định dạng JSON. Vui lòng thử lại.');
      }

      setResult(data);

      const newEntry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        medicationsInput: targetText,
        patientContext: targetContext,
        result: data,
        createdAt: data.analyzedAt || new Date().toISOString()
      };

      setHistory((prev) => [newEntry, ...prev].slice(0, 9));
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi kết nối máy chủ. Vui lòng thử lại.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMedicationsText('');
    setPatientContext(DEFAULT_PATIENT_CONTEXT);
    setResult(null);
    setError(null);
    setValidationError(null);
  };

  const handleSelectPreset = (preset: ClinicalPreset) => {
    setMedicationsText(preset.medications);
    setPatientContext(preset.patientContext);
    setValidationError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void runAnalysis(preset.medications, preset.patientContext);
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setMedicationsText(entry.medicationsInput);
    setPatientContext(entry.patientContext);
    setResult(entry.result);
    setError(null);
    setValidationError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onReset={handleReset} onNavigate={handleNavigate} />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-8">
        {/* Page Header */}
        <section className="flex flex-col gap-2 max-w-3xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Hỗ trợ sinh viên Dược phân tích đơn thuốc dưới góc độ dược sĩ lâm sàng: phát hiện tương tác tiềm ẩn, phân loại mức độ nghiêm trọng và tóm tắt cơ chế dược lý.
          </p>
        </section>

        {/* Primary Asymmetric Split Console */}
        <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-6 items-start">
          <MedicationInputPanel
            medicationsText={medicationsText}
            onMedicationsTextChange={(val) => {
              setMedicationsText(val);
              if (validationError) setValidationError(null);
            }}
            parsedMedications={parsedMedications}
            patientContext={patientContext}
            onPatientContextChange={setPatientContext}
            onAnalyze={() => void runAnalysis()}
            isLoading={isLoading}
            validationError={validationError}
          />

          <AnalysisResultView
            result={result}
            isLoading={isLoading}
            error={error}
            onRetry={() => void runAnalysis()}
          />
        </div>

        <ClinicalPresetsSection
          onSelectPreset={handleSelectPreset}
          isLoading={isLoading}
        />

        <HistorySection
          history={history}
          onSelectEntry={handleSelectHistory}
          onClearHistory={() => setHistory([])}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>RxCheck Lâm Sàng · Trợ lý Học tập Dược lý &amp; Dược lâm sàng</span>
          <span>Chỉ phục vụ mục đích học tập và tham khảo chuyên môn</span>
        </div>
      </footer>
    </div>
  );
}
