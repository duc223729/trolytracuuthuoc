# RxCheck Lâm Sàng — Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc

Ứng dụng web hỗ trợ sinh viên Dược kiểm tra nhanh các tương tác thuốc tiềm ẩn dưới góc độ dược sĩ lâm sàng: chuẩn hóa hoạt chất (INN), phân loại mức độ nghiêm trọng (**Nghiêm trọng**, **Trung bình**, **Nhẹ**), giải thích ngắn gọn cơ chế dược động học / dược lực học, gợi ý xử trí và các thông số cần theo dõi.

## Tính năng chính

- **Phân tích đơn thuốc bằng AI Dược sĩ lâm sàng**: Tự động quy đổi biệt dược sang hoạt chất chuẩn (INN), phân nhóm dược lý và phát hiện các cặp tương tác thuốc tiềm ẩn.
- **Phân loại mức độ nghiêm trọng rõ ràng**: Sắp xếp ưu tiên từ **Nghiêm trọng** → **Trung bình** → **Nhẹ**, kèm bộ lọc nhanh theo từng mức độ.
- **Bối cảnh bệnh nhân**: Tùy chọn yếu tố nguy cơ đi kèm (người cao tuổi ≥ 65, suy thận, suy gan, ghi chú lâm sàng) để phân tích sát thực tế.
- **Ca lâm sàng thực hành & Lịch sử tra cứu**: Tích hợp sẵn các đơn thuốc mẫu phổ biến (Tim mạch/Kháng đông, Triple Whammy, Macrolide & Statin, Hội chứng Serotonin) và lưu lịch sử tra cứu cục bộ trên trình duyệt.
- **Cảnh báo miễn trừ trách nhiệm y khoa**: Luôn hiển thị cố định ở cuối mọi kết quả phân tích.

## Yêu cầu môi trường

- **Node.js**: `22.x` (tương thích runtime từ Node.js 20.x trở lên; đã cấu hình `.nvmrc` và `engines.node = "22.x"`).
- **Trình quản lý gói**: `npm` (sử dụng `package-lock.json`).
- **API Key**: `GEMINI_API_KEY` (Google Gemini API).

## Cài đặt & Chạy cục bộ

1. Cài đặt phụ thuộc từ `package-lock.json`:

   ```bash
   npm ci
   ```

2. Tạo tệp `.env` từ `.env.example` và điền khóa API:

   ```bash
   cp .env.example .env
   ```

   Cập nhật giá trị `GEMINI_API_KEY` trong `.env`.

3. Khởi chạy môi trường phát triển (Express + Vite):

   ```bash
   npm run dev
   ```

   Ứng dụng chạy tại `http://localhost:3000`.

## Kiểm thử & Build

```bash
# Kiểm tra kiểu TypeScript
npm run lint

# Chạy bộ kiểm thử đơn vị & API endpoint (Vitest)
npm test

# Build giao diện tĩnh cho production (xuất ra thư mục dist/)
npm run build

# Chạy toàn bộ quy trình kiểm chứng (lint + test + build)
npm run verify
```

## Triển khai lên Vercel

Dự án đã được cấu hình sẵn `vercel.json` và hàm Serverless tại `/api/analyze-interactions`:

1. Đẩy mã nguồn lên GitHub (chỉ giữ `package-lock.json`, không dùng `bun.lock`).
2. Kết nối repository trên **Vercel** (Framework Preset: **Vite**).
3. Trong **Project Settings → General → Node.js Version**, chọn **22.x** cho đồng bộ với `package.json` và `.nvmrc`.
4. Trong **Project Settings → Environment Variables**, thêm biến:
   - `GEMINI_API_KEY`: Khóa Gemini API của bạn.
5. Nhấn **Deploy**. Vercel sẽ tự động chạy `npm ci` và `npm run build`.

## Miễn trừ trách nhiệm y khoa

Ứng dụng chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo chuyên môn cho sinh viên Dược. Kết quả phân tích không thay thế cho phán đoán lâm sàng, chẩn đoán hay chỉ định điều trị của bác sĩ và dược sĩ có chứng chỉ hành nghề.
