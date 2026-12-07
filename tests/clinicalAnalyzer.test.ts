import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContentMock = vi.fn();
const chatsCreateMock = vi.fn();
const sendMessageMock = vi.fn();

vi.mock('@google/genai', async () => {
  const actual = await vi.importActual<typeof import('@google/genai')>('@google/genai');
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: generateContentMock
      };
      chats = {
        create: chatsCreateMock
      };
    }
  };
});

import {
  analyzeDrugInteractions,
  chatWithPharmacist,
  DEFAULT_GEMINI_MODEL,
  FULL_MEDICAL_DISCLAIMER,
  getConfiguredModel,
  HttpError,
  STANDARD_DISCLAIMER
} from '../shared/clinicalAnalyzer';

describe('getConfiguredModel', () => {
  const originalModel = process.env.GEMINI_MODEL;

  afterEach(() => {
    if (originalModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = originalModel;
    }
  });

  it('sử dụng gemini-4-hydrogen làm giá trị dự phòng khi chưa cấu hình GEMINI_MODEL', () => {
    delete process.env.GEMINI_MODEL;
    expect(getConfiguredModel()).toBe(DEFAULT_GEMINI_MODEL);
    expect(getConfiguredModel()).toBe('gemini-4-hydrogen');
  });

  it('đọc tên mô hình từ biến môi trường GEMINI_MODEL khi đã cấu hình', () => {
    process.env.GEMINI_MODEL = 'gemini-4-neon';
    expect(getConfiguredModel()).toBe('gemini-4-neon');
  });
});

describe('chatWithPharmacist (Multi-turn Chatbot)', () => {
  const originalApiKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    chatsCreateMock.mockReset();
    sendMessageMock.mockReset();
    chatsCreateMock.mockReturnValue({
      sendMessage: sendMessageMock
    });
    process.env.GEMINI_API_KEY = 'test-api-key';
    delete process.env.GEMINI_MODEL;
  });

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalApiKey;
    }
    if (originalModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = originalModel;
    }
  });

  it('từ chối tin nhắn rỗng với mã 400', async () => {
    await expect(chatWithPharmacist({ message: '   ' })).rejects.toMatchObject({
      statusCode: 400
    });
  });

  it('gửi lịch sử hội thoại đa lượt vào ai.chats.create với cấu hình phù hợp và tự động gắn cảnh báo y khoa', async () => {
    sendMessageMock.mockResolvedValueOnce({
      text: 'Thay Aspirin bằng Paracetamol giúp giảm nguy cơ xuất huyết tiêu hóa khi dùng cùng Warfarin.'
    });

    const result = await chatWithPharmacist({
      message: 'Nếu tôi thay thuốc giảm đau thứ hai bằng Paracetamol thì sao?',
      history: [
        { role: 'user', text: 'Tôi đang dùng Warfarin và Aspirin cùng lúc, có nguy hiểm không?' },
        { role: 'model', text: 'Phối hợp Warfarin và Aspirin có tương tác mức độ Nghiêm trọng.' }
      ],
      patientContext: { elderly: true, renalImpairment: false, hepaticImpairment: false }
    });

    expect(chatsCreateMock).toHaveBeenCalledTimes(1);
    const createArgs = chatsCreateMock.mock.calls[0][0];
    expect(createArgs.model).toBe('gemini-4-hydrogen');
    expect(createArgs.config.thinkingConfig).toBeDefined();
    expect(createArgs.config.temperature).toBeUndefined();
    expect(createArgs.history).toHaveLength(2);
    expect(createArgs.history[0]).toEqual({
      role: 'user',
      parts: [{ text: 'Tôi đang dùng Warfarin và Aspirin cùng lúc, có nguy hiểm không?' }]
    });

    expect(sendMessageMock).toHaveBeenCalledTimes(1);
    expect(sendMessageMock.mock.calls[0][0].message).toContain('Người cao tuổi');
    expect(result.reply).toContain(STANDARD_DISCLAIMER);
    expect(result.model).toBe('gemini-4-hydrogen');
  });
});

describe('analyzeDrugInteractions', () => {
  const originalApiKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    generateContentMock.mockReset();
    process.env.GEMINI_API_KEY = 'test-api-key';
    delete process.env.GEMINI_MODEL;
  });

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalApiKey;
    }
    if (originalModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = originalModel;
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
    expect(result.disclaimer).toBe(FULL_MEDICAL_DISCLAIMER);
    expect(result.analyzedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });
});
