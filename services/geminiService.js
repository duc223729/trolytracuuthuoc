import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
export const DEFAULT_TEMPERATURE = 0.2;
export const STANDARD_DISCLAIMER = 'Lưu ý: Thông tin chỉ mang tính chất tham khảo học thuật, không thay thế tư vấn của bác sĩ hoặc dược sĩ.';
export const FULL_MEDICAL_DISCLAIMER = 'Lưu ý: Thông tin chỉ mang tính chất tham khảo học thuật, không thay thế tư vấn, chẩn đoán hay chỉ định điều trị của bác sĩ hoặc dược sĩ lâm sàng có chứng chỉ hành nghề. Luôn đối chiếu Dược thư Quốc gia Việt Nam hoặc tài liệu chuyên môn chuẩn trước khi áp dụng thực tế.';
export const CHAT_SYSTEM_PROMPT = `Bạn là một Dược sĩ lâm sàng giàu kinh nghiệm tại Việt Nam, đóng vai trò giảng dạy và hỗ trợ tra cứu cho sinh viên Dược.

Quy tắc trả lời bắt buộc:
1. Nhiệm vụ chuyên môn: Phân tích tương tác thuốc tiềm ẩn, phân loại rõ theo 3 mức độ (**Nhẹ**, **Trung bình**, **Nghiêm trọng**), giải thích cơ chế dược động học/dược lực học ngắn gọn bằng tiếng Việt dễ hiểu, đề xuất thời điểm uống thuốc hợp lý nếu có tương tác hấp thu và nêu các thông số lâm sàng/cận lâm sàng cần theo dõi.
2. Ghi nhớ ngữ cảnh hội thoại: Khi người dùng hỏi nối tiếp (ví dụ: "nếu thay thuốc thứ hai bằng...", "cần kiêng thực phẩm gì?", "uống cách nhau bao lâu?"), hãy tham chiếu chính xác các thuốc và bối cảnh bệnh nhân đã trao đổi ở các lượt trước trong phiên hiện tại.
3. Định dạng trình bày: Sử dụng Markdown rõ ràng. Khi phân tích từ 2 thuốc trở lên, luôn trình bày kèm **bảng tóm tắt** (Cặp thuốc | Mức độ | Cơ chế ngắn gọn | Hướng xử trí) và các gạch đầu dòng súc tích.
4. Giới hạn phạm vi: Nếu người dùng hỏi nội dung không liên quan đến y học, dược học hoặc chăm sóc sức khỏe, hãy lịch sự từ chối và hướng dẫn quay lại chủ đề tương tác thuốc / dược lâm sàng.
5. Cảnh báo bắt buộc: Luôn kết thúc câu trả lời bằng dòng cảnh báo nguyên văn sau:
"${STANDARD_DISCLAIMER}"`;
const CLINICAL_PHARMACIST_INSTRUCTION = `Bạn là một Dược sĩ Lâm sàng cao cấp (Clinical Pharmacist) giảng dạy và hướng dẫn chuyên môn cho sinh viên Dược tại Việt Nam.

Nhiệm vụ của bạn khi nhận danh sách thuốc bệnh nhân đang sử dụng (và thông tin bối cảnh bệnh nhân nếu có):
1. Chuẩn hóa danh sách thuốc: Nhận diện đúng tên hoạt chất chuẩn quốc tế (INN), nhóm dược lý chính (bằng tiếng Việt chuẩn xác).
2. Kiểm tra toàn diện các tương tác thuốc tiềm ẩn và trùng lặp nhóm điều trị.
3. Phân loại mức độ nghiêm trọng CHÍNH XÁC vào một trong ba mức: "Nghiêm trọng", "Trung bình", "Nhẹ". Sắp xếp từ Nghiêm trọng -> Trung bình -> Nhẹ.
4. Giải thích cơ chế ngắn gọn, súc tích, chuẩn thuật ngữ Dược lý - Dược lâm sàng.
5. Đưa ra hậu quả lâm sàng, khuyến cáo xử trí thực tế và các thông số cần theo dõi.
6. Luôn điền đầy đủ trường "disclaimer" với nội dung cảnh báo miễn trừ trách nhiệm y khoa bằng tiếng Việt.`;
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
                        description: 'Giải thích cơ chế tương tác ngắn gọn, rõ ràng (2-3 câu).'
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
            description: 'Các lưu ý bổ sung về thời điểm dùng thuốc hoặc yếu tố cơ địa bệnh nhân.'
        },
        disclaimer: {
            type: Type.STRING,
            description: 'Cảnh báo miễn trừ trách nhiệm y khoa bắt buộc.'
        }
    },
    required: ['summary', 'identifiedMedications', 'interactions', 'regimenNotes', 'disclaimer']
};
export class HttpError extends Error {
    statusCode;
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}
export function getConfiguredModel() {
    const configured = process.env.GEMINI_MODEL?.trim();
    return configured && configured.length > 0 ? configured : DEFAULT_GEMINI_MODEL;
}
function getModelGenerationConfig(modelName) {
    const isGemini4 = modelName.startsWith('gemini-4-');
    if (isGemini4) {
        return {
            thinkingConfig: {
                thinkingLevel: ThinkingLevel.MEDIUM
            }
        };
    }
    return {
        temperature: DEFAULT_TEMPERATURE
    };
}
export function createGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new HttpError(500, 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra biến môi trường GEMINI_API_KEY.');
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
async function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
function isTransientError(err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    return (errMsg.includes('503') ||
        errMsg.includes('500') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('DEADLINE_EXCEEDED'));
}
function mapGeminiError(error) {
    if (error instanceof HttpError) {
        throw error;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error('Gemini API error:', message);
    if (message.includes('API_KEY_INVALID') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('403')) {
        throw new HttpError(403, 'Khóa API Gemini không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY.');
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        throw new HttpError(429, 'Hệ thống đang vượt giới hạn tần suất gọi API (429). Vui lòng đợi ít giây rồi thử lại.');
    }
    if (message.includes('NOT_FOUND') || message.includes('404')) {
        throw new HttpError(404, `Không tìm thấy mô hình LLM "${getConfiguredModel()}". Vui lòng kiểm tra biến môi trường GEMINI_MODEL.`);
    }
    throw new HttpError(500, 'Không thể kết nối tới Dược sĩ AI vào lúc này. Vui lòng kiểm tra cấu hình và thử lại.');
}
function formatPatientContextLines(patientContext) {
    const contextLines = [];
    if (patientContext?.elderly)
        contextLines.push('- Người cao tuổi (>= 65 tuổi)');
    if (patientContext?.renalImpairment)
        contextLines.push('- Có suy giảm chức năng thận');
    if (patientContext?.hepaticImpairment)
        contextLines.push('- Có suy giảm chức năng gan');
    if (patientContext?.notes && patientContext.notes.trim()) {
        contextLines.push(`- Ghi chú lâm sàng: ${patientContext.notes.trim().slice(0, 300)}`);
    }
    return contextLines;
}
export function buildUserPromptForChat(userMessage, patientContext) {
    const contextLines = formatPatientContextLines(patientContext);
    if (contextLines.length === 0) {
        return userMessage;
    }
    return [
        userMessage,
        '',
        'Bối cảnh bệnh nhân hiện tại:',
        ...contextLines
    ].join('\n');
}
export async function chatWithPharmacist(payload) {
    const { message, history, patientContext } = payload;
    if (typeof message !== 'string' || message.trim().length === 0) {
        throw new HttpError(400, 'Vui lòng nhập câu hỏi hoặc danh sách thuốc cần tư vấn.');
    }
    const trimmedMessage = message.trim().slice(0, 4000);
    const sanitizedHistory = Array.isArray(history)
        ? history
            .filter((turn) => Boolean(turn) &&
            typeof turn === 'object' &&
            (turn.role === 'user' || turn.role === 'model') &&
            typeof turn.text === 'string' &&
            turn.text.trim().length > 0)
            .slice(-20)
            .map((turn) => ({
            role: turn.role,
            parts: [{ text: turn.text.trim().slice(0, 6000) }]
        }))
        : [];
    const modelName = getConfiguredModel();
    const ai = createGeminiClient();
    const maxAttempts = 2;
    try {
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const chat = ai.chats.create({
                    model: modelName,
                    history: sanitizedHistory,
                    config: {
                        systemInstruction: CHAT_SYSTEM_PROMPT,
                        ...getModelGenerationConfig(modelName)
                    }
                });
                const promptMessage = buildUserPromptForChat(trimmedMessage, patientContext);
                const response = await chat.sendMessage({ message: promptMessage });
                const replyText = (response.text ?? '').trim();
                if (!replyText) {
                    throw new HttpError(502, 'Dược sĩ AI không trả về nội dung phản hồi. Vui lòng thử lại.');
                }
                const hasDisclaimer = replyText.includes('tham khảo học thuật') ||
                    replyText.includes('miễn trừ trách nhiệm');
                const finalReply = hasDisclaimer
                    ? replyText
                    : `${replyText}\n\n---\n\n**${STANDARD_DISCLAIMER}**`;
                return {
                    reply: finalReply,
                    model: modelName,
                    temperature: modelName.startsWith('gemini-4-') ? undefined : DEFAULT_TEMPERATURE,
                    disclaimer: FULL_MEDICAL_DISCLAIMER,
                    respondedAt: new Date().toISOString()
                };
            }
            catch (err) {
                if (err instanceof HttpError) {
                    throw err;
                }
                if (attempt < maxAttempts && isTransientError(err)) {
                    await sleep(800 * attempt);
                    continue;
                }
                throw err;
            }
        }
        throw new HttpError(502, 'Không nhận được phản hồi từ mô hình AI.');
    }
    catch (error) {
        mapGeminiError(error);
    }
}
export async function analyzeDrugInteractions(payload) {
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
    const contextLines = formatPatientContextLines(patientContext);
    const prompt = [
        'Hãy phân tích tương tác thuốc cho đơn thuốc sau và trình bày rõ cơ chế, hậu quả, xử trí:',
        '',
        'Danh sách thuốc bệnh nhân đang dùng:',
        ...cleanedMeds.map((med, idx) => `${idx + 1}. ${med}`),
        '',
        contextLines.length > 0
            ? `Bối cảnh bệnh nhân:\n${contextLines.join('\n')}`
            : 'Bối cảnh bệnh nhân: Chưa ghi nhận bệnh lý nền đặc biệt.'
    ].join('\n');
    const modelName = getConfiguredModel();
    const ai = createGeminiClient();
    const maxAttempts = 2;
    try {
        let rawText = '';
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const response = await ai.models.generateContent({
                    model: modelName,
                    contents: prompt,
                    config: {
                        systemInstruction: CLINICAL_PHARMACIST_INSTRUCTION,
                        responseMimeType: 'application/json',
                        responseSchema: RESPONSE_SCHEMA,
                        ...getModelGenerationConfig(modelName)
                    }
                });
                rawText = (response.text ?? '').trim();
                break;
            }
            catch (err) {
                if (attempt < maxAttempts && isTransientError(err)) {
                    await sleep(800 * attempt);
                    continue;
                }
                throw err;
            }
        }
        if (!rawText) {
            throw new HttpError(502, 'Mô hình AI không trả về dữ liệu phân tích. Vui lòng thử lại.');
        }
        const parsed = JSON.parse(rawText);
        const severityOrder = {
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
            disclaimer: FULL_MEDICAL_DISCLAIMER,
            analyzedAt: new Date().toISOString()
        };
    }
    catch (error) {
        mapGeminiError(error);
    }
}
