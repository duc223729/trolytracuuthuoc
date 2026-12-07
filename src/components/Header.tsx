import { MessageSquarePlus } from 'lucide-react';

interface HeaderProps {
  onNewChat: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Header({ onNewChat, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#chatbot"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('chatbot');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
        >
          RxCheck Lâm Sàng
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#chatbot"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('chatbot');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Trò chuyện
          </a>
          <a
            href="#boi-canh"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('boi-canh');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Bối cảnh bệnh nhân
          </a>
          <a
            href="#ca-lam-sang"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('ca-lam-sang');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ca lâm sàng
          </a>
          <a
            href="#phan-loai"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('phan-loai');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Mức độ tương tác
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewChat}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          >
            <MessageSquarePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cuộc trò chuyện mới</span>
          </button>
        </div>
      </div>
    </header>
  );
}
