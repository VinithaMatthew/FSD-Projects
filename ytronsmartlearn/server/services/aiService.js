const httpError = require('../utils/httpError');

exports.MODES = {
  explain: 'Explain the concept in very simple, beginner-friendly language.',
  summarize: 'Summarize the current lesson in a short, clear way with key takeaways.',
  practice: 'Generate 5 practice questions (mix of conceptual and applied) with a brief answer key at the end.',
  next: 'Based on the course outline and the student progress, suggest what to study next and why.',
  analogy: 'Explain the topic using a relatable real-world analogy and one concrete example.',
  chat: 'Answer the student question helpfully.',
};

exports.askAI = async ({ system, history, message }) => {
  if (!process.env.AI_API_KEY) throw httpError(503, 'AI assistant is not configured (AI_API_KEY missing)');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const messages = [
    { role: 'system', content: system },
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: message },
  ];
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${process.env.AI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 1000,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw httpError(502, 'AI provider error: ' + (data.error?.message || res.status));
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw httpError(502, 'AI returned an empty answer. Try rephrasing your question.');
  return text;
};