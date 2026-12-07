import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContentMock = vi.fn();

vi.mock('@google/genai', async () => {
  const actual = await vi.importActual<typeof import('@google/genai')>('@google/genai');
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: generateContentMock
      };
    }
  };
});

import {
  analyzeDrugInteractions,
  HttpError,
  STANDARD_DISCLAIMER
} from '../shared/clinicalAnalyzer';

describe('analyzeDrugInteractions', () => {
  const originalApiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    generateContentMock.mockReset();
    process.env.GEMINI_API_KEY = 'test-api-key';
  });

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalApiKey;
    }
  });

  it('từ chối đầu vào không phải mảng thuốc với mã 400', async () => {
    await expect(
      analyzeDrugInteractions({ medications: 'Warfarin' })
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  it('yêu cầu ít nhất 2 loại thuốc hợp lệ sau khi lọc chuỗi rỗng', async () => {
    await expect(
      analyzeDrugInteractions({ medications: ['Warfarin 5mg', '   ', ''] })
    ).rejects.toBeInstanceOf(HttpError);

    await expect(
      analyzeDrugInteractions({ medications: ['Warfarin 5mg'] })
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  it('báo lỗi 500 rõ ràng khi thiếu GEMINI_API_KEY', async () => {
    delete process.env.GEMINI_API_KEY;
    await expect(
      analyzeDrugInteractions({ medications: ['Warfarin 5mg', 'Aspirin 81mg'] })
    ).rejects.toMatchObject({
      statusCode: 500
    });
  });

  it('sắp xếp tương tác theo thứ tự Nghiêm trọng -> Trung bình -> Nhẹ và luôn gắn cảnh báo y khoa', async () => {
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        summary: 'Đơn thuốc có tương tác cần theo dõi chặt chẽ.',
        identifiedMedications: [
          {
            inputName: 'Warfarin 5mg',
            genericName: 'Warfarin',
            drugClass: 'Thuốc chống đông kháng Vitamin K'
          },
          {
            inputName: 'Aspirin 81mg',
            genericName: 'Acid acetylsalicylic',
            drugClass: 'Kháng kết tập tiểu cầu'
          },
          {
            inputName: 'Omeprazole 20mg',
            genericName: 'Omeprazole',
            drugClass: 'Ức chế bơm proton (PPI)'
          }
        ],
        interactions: [
          {
            id: 'INT-01',
            drugs: ['Warfarin', 'Omeprazole'],
            severity: 'Nhẹ',
            mechanismType: 'Dược động học',
            mechanismSummary: 'Ức chế nhẹ chuyển hóa qua CYP2C19.',
            clinicalEffect: 'Có thể tăng nhẹ INR.',
            management: 'Theo dõi INR định kỳ.',
            monitoring: 'INR'
          },
          {
            id: 'INT-02',
            drugs: ['Warfarin', 'Acid acetylsalicylic'],
            severity: 'Nghiêm trọng',
            mechanismType: 'Dược lực học',
            mechanismSummary: 'Hiệp đồng ức chế đông máu và kết tập tiểu cầu.',
            clinicalEffect: 'Tăng mạnh nguy cơ xuất huyết tiêu hóa.',
            management: 'Tránh phối hợp nếu không có chỉ định bắt buộc.',
            monitoring: 'INR, dấu hiệu xuất huyết'
          },
          {
            id: 'INT-03',
            drugs: ['Omeprazole', 'Acid acetylsalicylic'],
            severity: 'Trung bình',
            mechanismType: 'Dược động học',
            mechanismSummary: 'Thay đổi pH dạ dày ảnh hưởng nhẹ hấp thu.',
            clinicalEffect: 'Ít ảnh hưởng lâm sàng nhưng cần lưu ý.',
            management: 'Dùng đúng thời điểm hướng dẫn.',
            monitoring: 'Triệu chứng tiêu hóa'
          }
        ],
        regimenNotes: ['Theo dõi dấu hiệu chảy máu chân răng hoặc phân đen.'],
        disclaimer: 'Placeholder'
      })
    });

    const result = await analyzeDrugInteractions({
      medications: ['Warfarin 5mg', 'Aspirin 81mg', 'Omeprazole 20mg'],
      patientContext: { elderly: true, renalImpairment: false, hepaticImpairment: false }
    });

    expect(result.interactions.map((i) => i.severity)).toEqual([
      'Nghiêm trọng',
      'Trung bình',
      'Nhẹ'
    ]);
    expect(result.disclaimer).toBe(STANDARD_DISCLAIMER);
    expect(result.analyzedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });
});
