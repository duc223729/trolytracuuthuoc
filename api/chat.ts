import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  chatWithPharmacist,
  HttpError,
  type ChatRequestPayload
} from '../services/geminiService.js';

export interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

export type VercelResponse = ServerResponse;

function sendJson(res: VercelResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: VercelRequest): Promise<ChatRequestPayload> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? (JSON.parse(req.body) as ChatRequestPayload) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      const raw = req.body.toString('utf8').trim();
      return raw ? (JSON.parse(raw) as ChatRequestPayload) : {};
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return req.body as ChatRequestPayload;
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as ChatRequestPayload) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Phương thức không được hỗ trợ. Vui lòng sử dụng POST.' });
    return;
  }

  try {
    const payload = await readJsonBody(req);
    const result = await chatWithPharmacist(payload);
    sendJson(res, 200, result);
  } catch (error: unknown) {
    if (error instanceof HttpError) {
      sendJson(res, error.statusCode, { error: error.message });
      return;
    }
    if (error instanceof SyntaxError) {
      sendJson(res, 400, { error: 'Dữ liệu JSON gửi lên không hợp lệ.' });
      return;
    }
    sendJson(res, 500, {
      error: 'Không thể kết nối tới Dược sĩ AI vào lúc này. Vui lòng thử lại.'
    });
  }
}
