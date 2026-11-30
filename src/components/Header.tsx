interface HeaderProps {
  onReset: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Header({ onReset, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#tra-cuu"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('tra-cuu');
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
            href="#tra-cuu"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tra-cuu');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu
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
            Phân loại mức độ
          </a>
          <a
            href="#lich-su"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('lich-su');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Lịch sử
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            Làm mới đơn
          </button>
        </div>
      </div>
    </header>
  );
}
