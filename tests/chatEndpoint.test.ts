import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const chatsCreateMock = vi.fn();
const sendMessageMock = vi.fn();

vi.mock('@google/genai', async () => {
  const actual = await vi.importActual<typeof import('@google/genai')>('@google/genai');
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      chats = {
        create: chatsCreateMock
      };
    }
  };
});

import handler, { type VercelRequest, type VercelResponse } from '../api/chat';
import { STANDARD_DISCLAIMER } from '../shared/clinicalAnalyzer';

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

describe('Vercel API endpoint /api/chat', () => {
  const originalApiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    chatsCreateMock.mockReset();
    sendMessageMock.mockReset();
    chatsCreateMock.mockReturnValue({
      sendMessage: sendMessageMock
    });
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
  });

  it('trả về 405 khi dùng phương thức GET', async () => {
    const req = createMockRequest({ method: 'GET' });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(405);
  });

  it('trả về 400 khi nội dung tin nhắn rỗng', async () => {
    const req = createMockRequest({
      method: 'POST',
      body: { message: '   ', history: [] }
    });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.getBodyJson().error).toBeTruthy();
  });

  it('trả về 200 cùng câu trả lời đa lượt và cảnh báo y khoa', async () => {
    sendMessageMock.mockResolvedValueOnce({
      text: `| Cặp thuốc | Mức độ | Cơ chế ngắn gọn |\n| --- | --- | --- |\n| Warfarin + Aspirin | Nghiêm trọng | Hiệp đồng tăng nguy cơ xuất huyết |\n\n${STANDARD_DISCLAIMER}`
    });

    const req = createMockRequest({
      method: 'POST',
      rawStreamBody: JSON.stringify({
        message: 'Tôi đang dùng Warfarin và Aspirin cùng lúc, có nguy hiểm không?',
        history: []
      })
    });
    const res = createMockResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    const json = res.getBodyJson();
    expect(String(json.reply)).toContain('Warfarin + Aspirin');
    expect(String(json.reply)).toContain(STANDARD_DISCLAIMER);
    expect(json.model).toBe('gemini-4-hydrogen');
  });
});
