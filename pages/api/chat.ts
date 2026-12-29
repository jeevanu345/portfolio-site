import type { NextApiRequest, NextApiResponse } from 'next';
import { promises as fs } from 'fs';
import path from 'path';
import { MAX_CONTENT, MAX_MESSAGES } from '../../lib/chat';
import {
  portfolioAnswer,
  redirectAnswer,
  restricted,
  retryAfter,
  safeAnswer,
  systemPrompt,
  timeAnswer,
  Turn,
} from '../../lib/sequoia';

export const config = { api: { bodyParser: { sizeLimit: '96kb' } } };
const models = [
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
];
const unavailable = {
  message: 'Chat is temporarily unavailable. Please retry.',
};
let prompt: string | undefined;

function validHistory(messages: unknown): messages is Turn[] {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= MAX_MESSAGES &&
    messages[0]?.role === 'user' &&
    messages[messages.length - 1]?.role === 'user' &&
    messages.every(
      (m, i) =>
        m &&
        (m.role === 'user' ||
          (m.role === 'assistant' && messages[i - 1]?.role === 'user')) &&
        typeof m.content === 'string' &&
        m.content.trim() &&
        m.content.length <= MAX_CONTENT
    )
  );
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  if (
    req.headers &&
    !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')
  )
    return res.status(415).json({ message: 'Expected JSON' });
  const messages: unknown = req.body?.messages;
  if (!validHistory(messages))
    return res.status(400).json({ message: 'Invalid conversation' });
  const answer = (content: string) =>
    res
      .status(200)
      .json({ choices: [{ message: { role: 'assistant', content } }] });
  const question = messages[messages.length - 1].content.trim();
  if (restricted(question)) return answer(redirectAnswer);
  const time = timeAnswer(question);
  if (time) return answer(time);
  const key = process.env.NVIDIA_API_KEY?.trim();

  // Keep prior turns as quoted data, never as client-defined instruction roles.
  const previous = messages
    .slice(-11, -1)
    .filter(m => !restricted(m.content))
    .map(({ role, content }) => ({
      role,
      content: content.slice(0, 1200),
    }));
  const savedAnswer = (reason: string) => {
    const fact = portfolioAnswer(question, previous);
    return fact && `From Jeevan’s portfolio (${reason})\n\n${fact}`;
  };
  const unavailableReply = (status: number) => {
    const saved = savedAnswer('AI unavailable');
    if (saved) return answer(saved);
    return res.status(status).json(unavailable);
  };
  const limited = (seconds: number) => {
    const saved = savedAnswer('AI busy');
    if (saved) return answer(saved);
    res.setHeader('Retry-After', String(seconds));
    return res
      .status(429)
      .json({ message: 'Please wait before asking again.' });
  };
  if (!key) return unavailableReply(503);
  // Only requests that reach NVIDIA count towards the limit.
  const ip =
    (process.env.VERCEL && req.headers?.['x-real-ip']) ||
    req.socket?.remoteAddress;
  const wait = ip ? retryAfter(String(ip)) : 0;
  if (wait) return limited(wait);
  try {
    if (!prompt)
      prompt = systemPrompt(
        await fs.readFile(
          path.join(process.cwd(), 'data', 'resume.txt'),
          'utf8'
        )
      );
  } catch {
    return unavailableReply(503);
  }
  for (const model of models) {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    const timeout = setTimeout(cancel, 12000);
    res.once?.('close', cancel);
    try {
      const response = await fetch(
        'https://integrate.api.nvidia.com/v1/chat/completions',
        {
          method: 'POST',
          redirect: 'error',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: 480,
            chat_template_kwargs: { enable_thinking: false },
            messages: [
              { role: 'system', content: prompt },
              { role: 'user', content: JSON.stringify({ previous, question }) },
            ],
          }),
        }
      );
      if (response.status === 429) return limited(30);
      if (!response.ok) {
        if (response.status === 404 || response.status >= 500) continue;
        return unavailableReply(502);
      }
      const choice = (await response.json())?.choices?.[0];
      const text = choice?.message?.content;
      if (
        typeof text !== 'string' ||
        !text.trim() ||
        text.length > MAX_CONTENT ||
        choice.finish_reason === 'length'
      )
        continue;
      return answer(safeAnswer(text.trim(), key));
    } catch {
      if (res.destroyed) return;
      if (controller.signal.aborted && model === models[1])
        return unavailableReply(504);
    } finally {
      clearTimeout(timeout);
      res.off?.('close', cancel);
    }
  }
  return unavailableReply(502);
}
