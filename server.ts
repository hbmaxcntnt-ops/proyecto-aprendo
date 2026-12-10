import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);
const MAX_CACHE_ENTRIES = 160;
const ttsCache = new Map<string, string>();

const apiKey = process.env.GEMINI_API_KEY;
const ttsAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function setCachedAudio(key: string, base64Audio: string): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, base64Audio);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/tts/status', (_req: Request, res: Response) => {
    res.json({ configured: Boolean(ttsAi) });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      if (!ttsAi) {
        res.status(503).json({ error: 'TTS_NOT_CONFIGURED' });
        return;
      }

      const rawText = req.body?.text;
      const rawVoice = req.body?.voiceName;
      if (typeof rawText !== 'string' || !rawText.trim()) {
        res.status(400).json({ error: 'INVALID_TEXT' });
        return;
      }

      const cleanText = rawText.trim().slice(0, 1500);
      const voiceName =
        typeof rawVoice === 'string' && ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Kore';

      const cacheKey = `${voiceName}::${cleanText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav' });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style:
                    'Warm, friendly native Latin American Spanish teacher from Colombia speaking clearly, naturally, and joyfully to children, with authentic Colombian/Latin American Spanish pronunciation.',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'EMPTY_AUDIO_RESPONSE' });
        return;
      }

      setCachedAudio(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'TTS_ERROR';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aprendo Kids server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
