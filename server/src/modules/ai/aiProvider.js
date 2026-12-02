import { env } from '../../config/env.js';

async function callGemini(systemPrompt, userPrompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 1024 },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const tokens = data?.usageMetadata?.totalTokenCount || Math.ceil((userPrompt.length + text.length) / 4);
  return { text, tokens, provider: 'gemini' };
}

async function callOpenAI(systemPrompt, userPrompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 1024,
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || '';
  const tokens = data?.usage?.total_tokens || Math.ceil((userPrompt.length + text.length) / 4);
  return { text, tokens, provider: 'openai' };
}

/**
 * Provider-agnostic AI completion with graceful dev fallback.
 */
export async function generateCompletion({ systemPrompt, userPrompt }) {
  try {
    if (env.AI_PROVIDER === 'gemini' && env.GEMINI_API_KEY) {
      return await callGemini(systemPrompt, userPrompt);
    }
    if (env.AI_PROVIDER === 'openai' && env.OPENAI_API_KEY) {
      return await callOpenAI(systemPrompt, userPrompt);
    }
  } catch (err) {
    console.warn(`⚠️ AI provider error, using fallback: ${err.message}`);
  }

  return {
    text: `[Dev AI Assistant]\nPrompt received: "${userPrompt.slice(0, 140)}"\n\n• Key takeaway 1: Organize your next concrete step.\n• Key takeaway 2: Break work into 25-minute Pomodoro blocks.`,
    tokens: Math.ceil(userPrompt.length / 4) + 30,
    provider: 'mock',
  };
}
