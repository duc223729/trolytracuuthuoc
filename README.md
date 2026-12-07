# RxCheck Lâm Sàng – Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc (v2.0)

## 1. Giới thiệu về ứng dụng

**RxCheck Lâm Sàng** là ứng dụng web tích hợp Trí tuệ nhân tạo (**AI Agent** đóng vai trò Dược sĩ lâm sàng) được xây dựng trên nền tảng **Google AI Studio** và triển khai trên **Vercel** trong khuôn khổ học phần *Nhập môn công nghệ số và Trí tuệ nhân tạo*. Ở phiên bản v2.0, ứng dụng được nâng cấp thành **Chatbot hội thoại đa lượt có ghi nhớ ngữ cảnh phiên làm việc**, giúp sinh viên Dược tra cứu nhanh các tương tác thuốc tiềm ẩn, hiểu cơ chế dược lý và trao đổi nối tiếp nhiều lượt.

- **Demo trực tuyến (Vercel):** https://trolytracuuthuoc.vercel.app
- **Kho lưu trữ mã nguồn (GitHub):** https://github.com/duc223729/trolytracuuthuoc

## 2. Đối tượng sử dụng

- **Sinh viên ngành Dược học, Y khoa, Điều dưỡng:** Dùng để ôn tập dược lý – dược lâm sàng, thực hành phân tích đơn thuốc và kiểm tra tương tác thuốc.
- **Giảng viên:** Sử dụng làm học liệu minh họa ứng dụng AI tạo sinh và AI Agent trong lĩnh vực Khoa học Sức khỏe.
- **Người dùng phổ thông:** Tra cứu thông tin tham khảo ban đầu về các cặp thuốc đang sử dụng trước khi trao đổi trực tiếp với bác sĩ hoặc dược sĩ.

## 3. Chức năng ứng dụng

- **Chatbot hội thoại đa lượt (v2.0 – Multi-turn Conversational AI):** Sử dụng phiên hội thoại có bộ nhớ ngắn hạn (Session Context Window), cho phép đặt câu hỏi nối tiếp dựa trên các thuốc đã nhập ở những lượt trước (ví dụ: thay thế một thuốc trong đơn, hỏi cách giãn thời gian uống, hoặc thực phẩm cần kiêng).
- **Quản lý phiên trò chuyện & Gợi ý nhanh:** Tích hợp sẵn các nút gợi ý câu hỏi nhanh (*Quick Prompts*) ngay phía trên ô nhập liệu và nút **Cuộc trò chuyện mới** ở thanh tiêu đề để làm mới ngữ cảnh phiên chat.
- **Phân tích đơn thuốc có cấu trúc:** Hỗ trợ nhập danh sách nhiều thuốc cùng bối cảnh bệnh nhân (cao tuổi ≥ 65, suy thận, suy gan) để xuất bảng chuẩn hóa hoạt chất (INN) và danh sách tương tác chi tiết.
- **Phân loại mức độ nghiêm trọng:** Gắn nhãn rõ theo 3 cấp độ **Nhẹ**, **Trung bình**, **Nghiêm trọng** kèm bảng tóm tắt cơ chế dược động học/dược lực học và thông số cần theo dõi.
- **Cảnh báo an toàn y khoa:** Luôn hiển thị thông báo miễn trừ trách nhiệm học thuật/y khoa ở cuối mọi phản hồi của AI.

## Cấu hình & Tùy chỉnh AI Agent

- **Mô hình LLM:** Cấu hình động qua biến môi trường `GEMINI_MODEL` (giá trị dự phòng mặc định: `gemini-4-hydrogen`).
- **Tham số sinh nội dung:** `temperature = 0.2` (áp dụng cho dòng mô hình hỗ trợ tham số lấy mẫu nhằm đảm bảo tính nhất quán, bám sát kiến thức dược lý).
- **System Prompt (`services/geminiService.ts`):** Thiết lập vai trò Dược sĩ lâm sàng tại Việt Nam, bắt buộc phân loại 3 mức độ tương tác (`Nhẹ`, `Trung bình`, `Nghiêm trọng`), trình bày bảng tóm tắt Markdown kèm gạch đầu dòng, từ chối lịch sự câu hỏi ngoài phạm vi y dược và luôn kết thúc bằng dòng cảnh báo miễn trừ trách nhiệm y khoa.
- **Biến môi trường bắt buộc:** `GEMINI_API_KEY` và `GEMINI_MODEL` (khai báo trong Google AI Studio Secrets, `.env.local` ở máy cá nhân và Environment Variables trên Vercel).

## 4. Cách triển khai ứng dụng

### Cách 1: Triển khai trực tuyến trên Vercel (Khuyến nghị)

1. Import kho lưu trữ `https://github.com/duc223729/trolytracuuthuoc` vào **Vercel** (Framework Preset: **Vite**).
2. Trong **Project Settings → General → Node.js Version**, chọn **22.x** (đồng bộ với `engines.node` và `.nvmrc`).
3. Trong **Settings → Environment Variables**, khai báo 2 biến:
   - `GEMINI_API_KEY` = `<API_Key_của_bạn>`
   - `GEMINI_MODEL` = `gemini-4-hydrogen`
4. Nhấn **Deploy** và chờ Vercel tự động chạy `npm ci` cùng `npm run build`.

### Cách 2: Chạy thử nghiệm trên máy tính cá nhân (Local)

```bash
git clone https://github.com/duc223729/trolytracuuthuoc.git
cd trolytracuuthuoc
npm ci

# Tạo file .env.local với nội dung:
# GEMINI_API_KEY=your_api_key_here
# GEMINI_MODEL=gemini-4-hydrogen

npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### Kiểm thử & Xác minh trước khi đẩy mã nguồn

```bash
npm run lint    # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm test        # Chạy unit tests & API endpoint tests (Vitest)
npm run build   # Build production (Vite -> dist/)
npm run verify  # Chạy toàn bộ lint + test + build
```

## 5. Cách sử dụng ứng dụng

1. Truy cập ứng dụng tại `https://trolytracuuthuoc.vercel.app` trên trình duyệt.
2. Tại giao diện **Chatbot hội thoại**, chọn các yếu tố bối cảnh bệnh nhân (nếu có) ở cột bên trái, hoặc chọn nhanh một **Ca lâm sàng mẫu**.
3. Nhập câu hỏi hoặc danh sách thuốc vào ô chat (ví dụ: *"Tôi đang dùng Warfarin và Aspirin cùng lúc, có nguy hiểm không?"*) rồi nhấn **Enter** hoặc nút **Gửi**.
4. Tiếp tục hỏi nối tiếp ngay trong cùng phiên (ví dụ: *"Nếu tôi thay thuốc giảm đau thứ hai bằng Paracetamol thì sao?"* hoặc bấm các nút **Gợi ý câu hỏi nhanh**).
5. Đọc kỹ bảng phân tích mức độ nghiêm trọng, cơ chế, thời điểm uống thuốc và dòng cảnh báo y khoa ở cuối phản hồi. Nhấn **Cuộc trò chuyện mới** khi muốn xóa ngữ cảnh phiên cũ để tra cứu ca bệnh mới.

## 6. Cách cập nhật và nâng cấp ứng dụng

1. Mở dự án trong giao diện **Build** của **Google AI Studio**.
2. Nhập yêu cầu chỉnh sửa giao diện, System Prompt hoặc tính năng mới vào khung chat và kiểm thử trực tiếp trên **Preview**.
3. Mở **Settings → GitHub**, nhập thông điệp commit và nhấn **Push changes to GitHub** để đồng bộ lên nhánh `main`.
4. **Vercel** sẽ tự động phát hiện commit mới và kích hoạt **Auto-Deploy** sau 1–2 phút.

## 7. Thông tin liên hệ của nhà phát triển

- **Họ và tên:** Nguyễn Mai Duy Đức
- **MSSV:** 26240010 – **Lớp:** 262401
- **Đơn vị:** Khoa KHSK, Trường Đại Học Gia Định
- **Email:** nguyenmaiduyduc3@gmail.com
- **GitHub:** https://github.com/duc223729

## 8. Thông tin về bản quyền

Copyright © 2026 Nguyễn Mai Duy Đức. Dự án được phát hành theo giấy phép **MIT License** phục vụ mục đích học tập và nghiên cứu.

*Lưu ý: Mọi thông tin do AI cung cấp chỉ mang tính chất tham khảo giáo dục, không thay thế phán đoán lâm sàng, chẩn đoán hay chỉ định điều trị của bác sĩ và dược sĩ.*
