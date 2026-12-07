import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Send,
  Loader2,
  ShieldAlert,
  RotateCcw,
  MessageSquareText,
  Sparkles
} from 'lucide-react';
import type { ChatMessage } from '../types/interaction';
import { MarkdownContent } from './MarkdownContent';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onSendMessage: (text: string) => void;
  onRetryLast: () => void;
}

const QUICK_PROMPTS = [
  'Kiểm tra tương tác Warfarin + Aspirin',
  'Nên uống các thuốc này cách nhau bao lâu?',
  'Có thực phẩm nào cần kiêng không?',
  'Nếu tôi thay thuốc giảm đau thứ hai bằng Paracetamol thì sao?'
];

export function ChatWorkspace({
  messages,
  isSending,
  error,
  onSendMessage,
  onRetryLast
}: ChatWorkspaceProps) {
  const [inputText, setInputText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const submitCurrent = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;
    setInputText('');
    onSendMessage(trimmed);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitCurrent();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitCurrent();
    }
  };

  return (
    <section
      id="chatbot"
      className="bg-white border border-slate-200 rounded-xl flex flex-col min-h-[620px] max-h-[78vh] overflow-hidden"
    >
      {/* Chat Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-white shrink-0">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
            Hội thoại với Dược sĩ Lâm sàng AI
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ghi nhớ ngữ cảnh trong phiên hiện tại · Hỗ trợ hỏi nối tiếp nhiều lượt
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap shrink-0">
          {messages.length} lượt tin
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-slate-50/40">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-start max-w-2xl mx-auto py-6 gap-4">
            <div className="inline-flex items-center gap-2 text-teal-800 font-display font-semibold text-sm">
              <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Bắt đầu phiên tư vấn tương tác thuốc</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 text-balance">
              Nhập danh sách thuốc hoặc đặt câu hỏi lâm sàng nối tiếp
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dược sĩ AI sẽ ghi nhớ các thuốc và thông tin bệnh nhân bạn đã cung cấp trong suốt phiên trò chuyện này. Bạn có thể hỏi ngay:
            </p>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc pl-5">
              <li>
                Lượt 1: <em>&ldquo;Tôi đang dùng Warfarin và Aspirin cùng lúc, có nguy hiểm không?&rdquo;</em>
              </li>
              <li>
                Lượt 2: <em>&ldquo;Nếu tôi thay thuốc giảm đau thứ hai bằng Paracetamol thì sao?&rdquo;</em>
              </li>
              <li>
                Nhấn <strong>Cuộc trò chuyện mới</strong> ở góc trên để xóa ngữ cảnh phiên cũ.
              </li>
            </ul>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 px-1">
                  <span className="font-medium text-slate-700">
                    {isUser ? 'Bạn (Sinh viên Dược)' : 'Dược sĩ Lâm sàng AI'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(msg.timestamp).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                {isUser ? (
                  <div className="max-w-[85%] sm:max-w-[75%] bg-teal-700 text-white px-4 py-3 rounded-xl rounded-br-xs text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </div>
                ) : (
                  <div className="max-w-[95%] sm:max-w-[88%] bg-white border border-slate-200 px-4 sm:px-5 py-3.5 rounded-xl rounded-bl-xs">
                    <MarkdownContent content={msg.text} />
                  </div>
                )}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex flex-col items-start" aria-live="polite">
            <div className="text-xs font-medium text-slate-600 mb-1 px-1">
              Dược sĩ Lâm sàng AI
            </div>
            <div className="inline-flex items-center gap-2.5 bg-white border border-slate-200 px-4 py-3 rounded-xl rounded-bl-xs text-sm text-slate-700">
              <Loader2 className="w-4 h-4 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
              <span>Dược sĩ AI đang trả lời...</span>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="text-sm text-rose-800">{error}</p>
            <button
              type="button"
              onClick={onRetryLast}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Thử gửi lại
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts & Input Dock */}
      <div className="border-t border-slate-200 bg-white px-4 sm:px-6 py-4 flex flex-col gap-3 shrink-0">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
            <span>Gợi ý câu hỏi nhanh</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((promptText) => (
              <button
                key={promptText}
                type="button"
                disabled={isSending}
                onClick={() => onSendMessage(promptText)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 border border-slate-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50 text-left"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhập danh sách thuốc hoặc câu hỏi nối tiếp... (Nhấn Enter để gửi, Shift+Enter xuống dòng)"
            aria-label="Nhập câu hỏi cho Dược sĩ AI"
            className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 resize-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 disabled:pointer-events-none rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Gửi</span>
          </button>
        </form>

        <div className="flex items-start gap-2 text-xs text-slate-500 pt-1">
          <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Lưu ý: Thông tin chỉ mang tính chất tham khảo học thuật, không thay thế tư vấn của bác sĩ hoặc dược sĩ.
          </span>
        </div>
      </div>
    </section>
  );
}
