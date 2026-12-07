import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const STANDARD_DISCLAIMER =
  'Cảnh báo miễn trừ trách nhiệm y khoa: Thông tin do Trợ lý AI Dược lâm sàng cung cấp chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo chuyên môn cho sinh viên Dược. Kết quả phân tích không thay thế cho phán đoán lâm sàng, chỉ định điều trị hay tư vấn trực tiếp của bác sĩ và dược sĩ lâm sàng có chứng chỉ hành nghề. Luôn đối chiếu với Dược thư Quốc gia Việt Nam, tờ hướng dẫn sử dụng thuốc (SmPC) hoặc cơ sở dữ liệu chuẩn (Micromedex, Lexicomp, Stockley) trước khi áp dụng trên lâm sàng.';

const CLINICAL_PHARMACIST_INSTRUCTION = `Bạn là một Dược sĩ Lâm sàng cao cấp (Clinical Pharmacist) giảng dạy và hướng dẫn chuyên môn cho sinh viên Dược tại Việt Nam.

Nhiệm vụ của bạn khi nhận danh sách thuốc bệnh nhân đang sử dụng (và thông tin bối cảnh bệnh nhân nếu có):
1. Chuẩn hóa danh sách thuốc: Nhận diện đúng tên hoạt chất chuẩn quốc tế (INN), nhóm dược lý chính (bằng tiếng Việt chuẩn xác, ví dụ: "Thuốc chống đông kháng Vitamin K", "Ức chế men chuyển ACE"). Nếu người dùng nhập biệt dược phổ biến (ví dụ: Augmentin, Lipitor, Nexium, Plavix, Glucophage, Concor, Panadol...), hãy quy đổi sang hoạt chất tương ứng trong mục genericName.
2. Kiểm tra toàn diện các tương tác thuốc tiềm ẩn:
   - Kiểm tra tất cả các cặp thuốc có tương tác đáng kể (Dược động học: hấp thu/chelat hóa, chuyển hóa CYP450, vận chuyển P-gp, thải trừ qua thận; Dược lực học: hiệp đồng tăng độc tính, đối kháng, kéo dài khoảng QT, xuất huyết, hội chứng Serotonin, tăng kali máu, suy thận cấp...).
   - Kiểm tra cả nguy cơ trùng lặp nhóm điều trị (therapeutic duplication) nếu có 2 thuốc cùng nhóm.
   - Không bịa đặt tương tác nếu hai thuốc thực sự không có tương tác có ý nghĩa lâm sàng. Nếu không có tương tác nào đáng kể, trả về mảng interactions rỗng và nêu rõ trong summary.
3. Phân loại mức độ nghiêm trọng CHÍNH XÁC vào một trong ba mức:
   - "Nghiêm trọng": Tương tác chống chỉ định hoặc đe dọa tính mạng/tổn thương cơ quan nặng, cần tránh phối hợp hoặc thay thế thuốc ngay.
   - "Trung bình": Tương tác có ý nghĩa lâm sàng, có thể dùng thận trọng nếu bắt buộc nhưng cần điều chỉnh liều, giãn cách thời điểm uống hoặc theo dõi sát.
   - "Nhẹ": Tương tác ít ý nghĩa lâm sàng hoặc ảnh hưởng nhẹ, thường không cần thay đổi phác đồ nhưng sinh viên cần biết cơ chế để lưu ý.
   Sắp xếp danh sách tương tác theo thứ tự ưu tiên: Nghiêm trọng -> Trung bình -> Nhẹ.
4. Giải thích cơ chế ngắn gọn, súc tích, chuẩn thuật ngữ Dược lý - Dược lâm sàng (nêu rõ enzyme CYP cụ thể, thụ thể, kênh ion, hoặc cơ chế sinh lý bệnh nếu biết).
5. Đưa ra hậu quả lâm sàng, khuyến cáo xử trí thực tế của dược sĩ lâm sàng (ví dụ: đổi sang thuốc cùng nhóm ít qua CYP3A4 như Pravastatin/Rosuvastatin, uống cách nhau 2 giờ, giảm liều...) và các thông số cận lâm sàng/lâm sàng cần theo dõi (INR, Creatinine huyết thanh, Kali máu, ECG/QTc, CK...).
6. Luôn điền đầy đủ trường "disclaimer" với nội dung cảnh báo miễn trừ trách nhiệm y khoa rõ ràng bằng tiếng Việt.

Ngôn ngữ phản hồi: Tiếng Việt chuẩn chuyên ngành Y - Dược, văn phong khoa học, khách quan, ngắn gọn, dễ tra cứu.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Tóm tắt nhận định tổng quan của dược sĩ lâm sàng về phác đồ (2-3 câu ngắn gọn).'
    },
    identifiedMedications: {
      type: Type.ARRAY,
      description: 'Danh sách các thuốc đã được nhận diện và chuẩn hóa hoạt chất.',
      items: {
        type: Type.OBJECT,
        properties: {
          inputName: { type: Type.STRING, description: 'Tên thuốc người dùng nhập.' },
          genericName: { type: Type.STRING, description: 'Tên hoạt chất chuẩn (INN).' },
          drugClass: { type: Type.STRING, description: 'Nhóm dược lý bằng tiếng Việt.' }
        },
        required: ['inputName', 'genericName', 'drugClass']
      }
    },
    interactions: {
      type: Type.ARRAY,
      description: 'Danh sách các tương tác thuốc tiềm ẩn được phát hiện, sắp xếp từ Nghiêm trọng đến Nhẹ.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Mã định danh ngắn cho cặp tương tác, ví dụ INT-01.' },
          drugs: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Tên 2 (hoặc 3) hoạt chất tham gia tương tác.'
          },
          severity: {
            type: Type.STRING,
            enum: ['Nghiêm trọng', 'Trung bình', 'Nhẹ'],
            description: 'Phân loại mức độ nghiêm trọng.'
          },
          mechanismType: {
            type: Type.STRING,
            enum: ['Dược động học', 'Dược lực học', 'Hỗn hợp', 'Trùng lặp nhóm thuốc'],
            description: 'Phân loại cơ chế tương tác.'
          },
          mechanismSummary: {
            type: Type.STRING,
            description: 'Giải thích cơ chế tương tác ngắn gọn, rõ ràng (2-3 câu, nêu rõ enzyme/receptor/cơ chế).'
          },
          clinicalEffect: {
            type: Type.STRING,
            description: 'Hậu quả hoặc biểu hiện lâm sàng có thể xảy ra.'
          },
          management: {
            type: Type.STRING,
            description: 'Khuyến cáo xử trí lâm sàng cho dược sĩ.'
          },
          monitoring: {
            type: Type.STRING,
            description: 'Các chỉ số cận lâm sàng hoặc dấu hiệu sinh tồn cần theo dõi.'
          }
        },
        required: [
          'id',
          'drugs',
          'severity',
          'mechanismType',
          'mechanismSummary',
          'clinicalEffect',
          'management',
          'monitoring'
        ]
      }
    },
    regimenNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Các lưu ý bổ sung về thời điểm dùng thuốc hoặc yếu tố cơ địa bệnh nhân (nếu có).'
    },
    disclaimer: {
      type: Type.STRING,
      description: 'Cảnh báo miễn trừ trách nhiệm y khoa bắt buộc.'
    }
  },
  required: ['summary', 'identifiedMedications', 'interactions', 'regimenNotes', 'disclaimer']
};

export interface AnalyzeRequestPayload {
  medications?: unknown;
  patientContext?: {
    elderly?: boolean;
    renalImpairment?: boolean;
    hepaticImpairment?: boolean;
    notes?: string;
  };
}

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new HttpError(
      500,
      'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra biến môi trường GEMINI_API_KEY.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiWithRetry(prompt: string) {
  const ai = getGeminiClient();
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: CLINICAL_PHARMACIST_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM
          }
        }
      });
    } catch (err: unknown) {
      if (err instanceof HttpError) {
        throw err;
      }
      const errMsg = err instanceof Error ? err.message : String(err);
      const isTransient =
        errMsg.includes('503') ||
        errMsg.includes('500') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('DEADLINE_EXCEEDED');

      if (attempt < maxAttempts && isTransient) {
        await sleep(800 * attempt);
        continue;
      }
      throw err;
    }
  }
  throw new HttpError(502, 'Không nhận được phản hồi từ mô hình AI.');
}

export async function analyzeDrugInteractions(payload: AnalyzeRequestPayload) {
  const { medications, patientContext } = payload;

  if (!Array.isArray(medications)) {
    throw new HttpError(400, 'Danh sách thuốc không hợp lệ.');
  }

  const cleanedMeds = medications
    .map((m) => (typeof m === 'string' ? m.trim() : ''))
    .filter((m) => m.length > 0)
    .slice(0, 25);

  if (cleanedMeds.length < 2) {
    throw new HttpError(400, 'Vui lòng nhập ít nhất 2 loại thuốc để kiểm tra tương tác thuốc.');
  }

  const contextLines: string[] = [];
  if (patientContext?.elderly) contextLines.push('- Người cao tuổi (>= 65 tuổi)');
  if (patientContext?.renalImpairment) contextLines.push('- Có suy giảm chức năng thận');
  if (patientContext?.hepaticImpairment) contextLines.push('- Có suy giảm chức năng gan');
  if (patientContext?.notes && patientContext.notes.trim()) {
    contextLines.push(`- Ghi chú lâm sàng: ${patientContext.notes.trim().slice(0, 300)}`);
  }

  const prompt = [
    'Hãy phân tích tương tác thuốc cho đơn thuốc sau:',
    '',
    'Danh sách thuốc bệnh nhân đang dùng:',
    ...cleanedMeds.map((med, idx) => `${idx + 1}. ${med}`),
    '',
    contextLines.length > 0
      ? `Bối cảnh bệnh nhân:\n${contextLines.join('\n')}`
      : 'Bối cảnh bệnh nhân: Chưa ghi nhận bệnh lý nền đặc biệt.'
  ].join('\n');

  try {
    const response = await callGeminiWithRetry(prompt);
    const rawText = (response.text ?? '').trim();

    if (!rawText) {
      throw new HttpError(502, 'Mô hình AI không trả về dữ liệu phân tích. Vui lòng thử lại.');
    }

    const parsed = JSON.parse(rawText) as {
      summary?: string;
      identifiedMedications?: unknown[];
      interactions?: Array<{ severity?: string }>;
      regimenNotes?: string[];
      disclaimer?: string;
    };

    const severityOrder: Record<string, number> = {
      'Nghiêm trọng': 0,
      'Trung bình': 1,
      'Nhẹ': 2
    };

    const sortedInteractions = Array.isArray(parsed.interactions)
      ? [...parsed.interactions].sort((a, b) => {
          const rankA = severityOrder[a.severity ?? 'Nhẹ'] ?? 3;
          const rankB = severityOrder[b.severity ?? 'Nhẹ'] ?? 3;
          return rankA - rankB;
        })
      : [];

    return {
      summary: parsed.summary || 'Đã hoàn tất rà soát tương tác thuốc.',
      identifiedMedications: Array.isArray(parsed.identifiedMedications)
        ? parsed.identifiedMedications
        : [],
      interactions: sortedInteractions,
      regimenNotes: Array.isArray(parsed.regimenNotes) ? parsed.regimenNotes : [],
      disclaimer: STANDARD_DISCLAIMER,
      analyzedAt: new Date().toISOString()
    };
  } catch (error: unknown) {
    if (error instanceof HttpError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    console.error('Interaction analysis error:', message);

    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      throw new HttpError(
        403,
        'Khóa API Gemini không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY.'
      );
    }

    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      throw new HttpError(
        429,
        'Hệ thống đang vượt giới hạn tần suất gọi API (429). Vui lòng đợi ít giây rồi nhấn Phân tích lại.'
      );
    }

    throw new HttpError(
      500,
      'Không thể phân tích tương tác thuốc vào lúc này. Vui lòng kiểm tra kết nối và thử lại.'
    );
  }
}
