import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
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

import handler, { type VercelRequest, type VercelResponse } from '../api/analyze-interactions';
import { FULL_MEDICAL_DISCLAIMER } from '../shared/clinicalAnalyzer';

function createMockRequest(options: {
  method: string;
  body?: unknown;
  rawStreamBody?: string;
}): VercelRequest {
  const stream = Readable.from(
    options.rawStreamBody !== undefined ? [Buffer.from(options.rawStreamBody, 'utf8')] : []
  ) as unknown as VercelRequest;
  stream.method = options.method;
  if (options.body !== undefined) {
    stream.body = options.body;
  }
  return stream;
}

type MockVercelResponse = VercelResponse & {
  getBodyJson: () => Record<string, unknown>;
  getHeaders: () => Record<string, string>;
};

function createMockResponse(): MockVercelResponse {
  const headers: Record<string, string> = {};
  let bodyText = '';
  const emitter = new EventEmitter();

  const res = Object.assign(emitter, {
    statusCode: 200,
    setHeader(name: string, value: string | number | readonly string[]) {
      headers[name.toLowerCase()] = Array.isArray(value) ? value.join(', ') : String(value);
      return res;
    },
    end(chunk?: unknown) {
      if (chunk !== undefined) {
        bodyText += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk);
      }
      return res;
    },
    getBodyJson: () => (bodyText ? (JSON.parse(bodyText) as Record<string, unknown>) : {}),
    getHeaders: () => headers
  });

  return res as unknown as MockVercelResponse;
}

describe('Vercel API endpoint /api/analyze-interactions', () => {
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

  it('trả về 204 cho yêu cầu OPTIONS preflight', async () => {
    const req = createMockRequest({ method: 'OPTIONS' });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(204);
    expect(res.getHeaders()['allow']).toContain('POST');
  });

  it('trả về 405 khi dùng phương thức GET', async () => {
    const req = createMockRequest({ method: 'GET' });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(405);
    expect(res.getBodyJson().error).toBeTruthy();
  });

  it('trả về 400 khi payload JSON không hợp lệ', async () => {
    const req = createMockRequest({
      method: 'POST',
      rawStreamBody: '{invalid-json'
    });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.getBodyJson().error).toContain('JSON');
  });

  it('trả về 400 khi gửi ít hơn 2 thuốc', async () => {
    const req = createMockRequest({
      method: 'POST',
      body: { medications: ['Warfarin 5mg'] }
    });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.getBodyJson().error).toContain('2 loại thuốc');
  });

  it('trả về 200 kèm kết quả phân tích chuẩn JSON khi gửi stream body hợp lệ', async () => {
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        summary: 'Phát hiện 1 tương tác nghiêm trọng.',
        identifiedMedications: [
          {
            inputName: 'Clarithromycin 500mg',
            genericName: 'Clarithromycin',
            drugClass: 'Kháng sinh Macrolide'
          },
          {
            inputName: 'Simvastatin 40mg',
            genericName: 'Simvastatin',
            drugClass: 'Statin hạ lipid máu'
          }
        ],
        interactions: [
          {
            id: 'INT-01',
            drugs: ['Clarithromycin', 'Simvastatin'],
            severity: 'Nghiêm trọng',
            mechanismType: 'Dược động học',
            mechanismSummary: 'Clarithromycin ức chế mạnh CYP3A4 làm tăng nồng độ Simvastatin.',
            clinicalEffect: 'Tăng nguy cơ bệnh cơ và tiêu cơ vân.',
            management: 'Tạm ngưng Simvastatin trong thời gian dùng Clarithromycin hoặc đổi sang Azithromycin.',
            monitoring: 'Creatine kinase (CK), đau nhức cơ'
          }
        ],
        regimenNotes: ['Ưu tiên statin không chuyển hóa qua CYP3A4 nếu cần dùng lâu dài.'],
        disclaimer: ''
      })
    });

    const req = createMockRequest({
      method: 'POST',
      rawStreamBody: JSON.stringify({
        medications: ['Clarithromycin 500mg', 'Simvastatin 40mg'],
        patientContext: { elderly: false, renalImpairment: false, hepaticImpairment: false }
      })
    });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getHeaders()['content-type']).toContain('application/json');
    const json = res.getBodyJson();
    expect(json.summary).toBe('Phát hiện 1 tương tác nghiêm trọng.');
    expect(json.disclaimer).toBe(FULL_MEDICAL_DISCLAIMER);
    expect(Array.isArray(json.interactions)).toBe(true);
  });
});
