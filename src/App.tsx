import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ClinicalContextSidebar } from './components/ClinicalContextSidebar';
import { MedicationInputPanel } from './components/MedicationInputPanel';
import { AnalysisResultView } from './components/AnalysisResultView';
import { ClinicalPresetsSection } from './components/ClinicalPresetsSection';
import { HistorySection } from './components/HistorySection';
import { parseMedicationList } from './utils/medications';
import type {
  AnalysisResult,
  ChatMessage,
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

type WorkspaceMode = 'chat' | 'structured';

export default function App() {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('chat');

  // Multi-turn session state (short-term memory: cleared on reload or "Cuộc trò chuyện mới")
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  // Shared patient context
  const [patientContext, setPatientContext] = useState<PatientContext>(DEFAULT_PATIENT_CONTEXT);

  // Structured analyzer state
  const [medicationsText, setMedicationsText] = useState<string>('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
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

  const sendChatMessage = async (
    rawText: string,
    options?: {
      contextOverride?: PatientContext;
      skipAppendUser?: boolean;
      historySnapshot?: ChatMessage[];
    }
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSendingChat) return;

    const activeHistory = options?.historySnapshot ?? messages;
    const activeContext = options?.contextOverride ?? patientContext;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString()
    };

    if (!options?.skipAppendUser) {
      setMessages((prev) => [...prev, userMsg]);
    }

    setChatError(null);
    setLastFailedPrompt(null);
    setIsSendingChat(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: activeHistory.map((m) => ({ role: m.role, text: m.text })),
          patientContext: activeContext
        })
      });

      const rawBody = await response.text();
      let data: { reply?: string; model?: string; respondedAt?: string; error?: string } | null =
        null;
      if (rawBody) {
        try {
          data = JSON.parse(rawBody) as {
            reply?: string;
            model?: string;
            respondedAt?: string;
            error?: string;
          };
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

      if (!data?.reply) {
        throw new Error('Phản hồi từ Dược sĩ AI không hợp lệ. Vui lòng thử lại.');
      }

      const aiMsg: ChatMessage = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'model',
        text: data.reply,
        timestamp: data.respondedAt || new Date().toISOString(),
        model: data.model
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi kết nối máy chủ. Vui lòng thử lại.';
      setChatError(message);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleRetryChat = () => {
    if (!lastFailedPrompt || isSendingChat) return;
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    const historyBeforeLast = lastUserIdx >= 0 ? messages.slice(0, lastUserIdx) : messages;
    void sendChatMessage(lastFailedPrompt, {
      skipAppendUser: true,
      historySnapshot: historyBeforeLast
    });
  };

  const handleNewChat = () => {
    setMessages([]);
    setChatError(null);
    setLastFailedPrompt(null);
    setWorkspaceMode('chat');
  };

  const handleStartPresetChat = (preset: ClinicalPreset) => {
    setPatientContext(preset.patientContext);
    setMessages([]);
    setChatError(null);
    setLastFailedPrompt(null);
    setWorkspaceMode('chat');

    const medNames = preset.medications.split('\n').join(', ');
    const prompt = `Kiểm tra tương tác thuốc cho bệnh nhân (${preset.title}) đang dùng: ${medNames}.`;
    void sendChatMessage(prompt, {
      contextOverride: preset.patientContext,
      historySnapshot: []
    });
  };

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
    setAnalysisError(null);
    setIsAnalyzing(true);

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
      setAnalysisError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectStructuredPreset = (preset: ClinicalPreset) => {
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
    setAnalysisError(null);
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
      <Header onNewChat={handleNewChat} onNavigate={handleNavigate} />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Page Heading & Mode Switch */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex flex-col gap-1.5 max-w-3xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Dược sĩ lâm sàng AI hỗ trợ sinh viên Dược kiểm tra tương tác thuốc, phân loại mức độ nghiêm trọng và hỏi đáp nối tiếp theo ngữ cảnh phiên làm việc.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chế độ làm việc"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-end shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'chat'}
              onClick={() => setWorkspaceMode('chat')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'chat'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chatbot hội thoại
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'structured'}
              onClick={() => setWorkspaceMode('structured')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'structured'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phân tích đơn có cấu trúc
            </button>
          </div>
        </section>

        {workspaceMode === 'chat' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
            <ClinicalContextSidebar
              patientContext={patientContext}
              onPatientContextChange={setPatientContext}
              onStartPresetChat={handleStartPresetChat}
              isSending={isSendingChat}
            />

            <ChatWorkspace
              messages={messages}
              isSending={isSendingChat}
              error={chatError}
              onSendMessage={(text) => void sendChatMessage(text)}
              onRetryLast={handleRetryChat}
            />
          </div>
        ) : (
          <>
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
                isLoading={isAnalyzing}
                validationError={validationError}
              />

              <AnalysisResultView
                result={result}
                isLoading={isAnalyzing}
                error={analysisError}
                onRetry={() => void runAnalysis()}
              />
            </div>

            <ClinicalPresetsSection
              onSelectPreset={handleSelectStructuredPreset}
              isLoading={isAnalyzing}
            />

            <HistorySection
              history={history}
              onSelectEntry={handleSelectHistory}
              onClearHistory={() => setHistory([])}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>RxCheck Lâm Sàng · Học phần Nhập môn Công nghệ số &amp; Trí tuệ nhân tạo</span>
          <span>Thông tin chỉ phục vụ mục đích học tập và tham khảo chuyên môn</span>
        </div>
      </footer>
    </div>
  );
}
