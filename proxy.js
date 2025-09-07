// GitHub Models → OpenAI-style proxy for JanitorAI
// Requires: Node.js 18+
// Usage: copy .env.example to .env and set GITHUB_TOKEN
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Readable } = require('stream');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const ENDPOINT = process.env.GITHUB_MODELS_ENDPOINT || 'https://models.github.ai/inference';
const DEFAULT_MODEL = process.env.GITHUB_MODEL || 'deepseek/DeepSeek-V3-0324';

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'OpenAI-compatible proxy for GitHub Models', model: DEFAULT_MODEL });
});

app.get('/v1/models', (req, res) => {
  res.json({
    object: 'list',
    data: [{ id: DEFAULT_MODEL, object: 'model', owned_by: 'github-models' }]
  });
});

app.post('/v1/chat/completions', async (req, res) => {
  if (!GITHUB_TOKEN) {
    return res.status(500).json({ error: { message: 'Missing GITHUB_TOKEN in server environment' } });
  }

  try {
    const { messages, temperature = 0.8, top_p = 0.9, max_tokens = 2048, stream = false, model } = req.body || {};
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: { message: 'messages[] is required' } });
    }

    const ghModel = model || DEFAULT_MODEL;
    const ghBody = { model: ghModel, messages, temperature, top_p, max_tokens, stream };

    const ghResp = await fetch(`${ENDPOINT}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(ghBody)
    });

    if (stream) {
      // Pass-through SSE stream
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Forward upstream status if not OK
      if (!ghResp.ok && ghResp.status !== 200) {
        res.write(`data: ${JSON.stringify({ error: { status: ghResp.status } })}\n\n`);
        res.end();
        return;
      }

      const nodeStream = Readable.fromWeb(ghResp.body);
      nodeStream.on('data', chunk => res.write(chunk));
      nodeStream.on('end', () => res.end());
      nodeStream.on('error', err => {
        console.error('Stream error:', err);
        res.end();
      });
      return;
    }

    const data = await ghResp.json().catch(() => ({}));

    if (!ghResp.ok) {
      return res.status(ghResp.status).json({ error: data.error || data || { message: 'Upstream error' } });
    }

    const choice = (data.choices && data.choices[0]) || {};
    const openaiResp = {
      id: data.id || `cmpl-${Date.now()}`,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: ghModel,
      choices: [
        {
          index: 0,
          message: choice.message || { role: 'assistant', content: choice.text || '' },
          finish_reason: choice.finish_reason || 'stop'
        }
      ],
      usage: data.usage || undefined
    };

    res.json(openaiResp);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: { message: e.message || 'Proxy error' } });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Proxy server running at http://localhost:${PORT}/v1`);
});
