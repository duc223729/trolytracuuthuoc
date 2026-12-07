import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeDrugInteractions,
  chatWithPharmacist,
  HttpError,
  type AnalyzeRequestPayload,
  type ChatRequestPayload
} from './shared/clinicalAnalyzer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.post('/api/chat', async (req, res) => {
    try {
      const result = await chatWithPharmacist(req.body as ChatRequestPayload);
      res.json(result);
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      res.status(500).json({
        error: 'Không thể kết nối tới Dược sĩ AI vào lúc này. Vui lòng thử lại.'
      });
    }
  });

  app.post('/api/analyze-interactions', async (req, res) => {
    try {
      const result = await analyzeDrugInteractions(req.body as AnalyzeRequestPayload);
      res.json(result);
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      res.status(500).json({
        error: 'Không thể phân tích tương tác thuốc vào lúc này. Vui lòng thử lại.'
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
