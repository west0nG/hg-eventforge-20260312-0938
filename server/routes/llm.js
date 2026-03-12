const express = require('express');
const router = express.Router();

router.post('/generate-variations', async (req, res) => {
  const { selectedEvent, variables, count } = req.body;

  if (!selectedEvent || !variables || !count) {
    return res.status(400).json({ error: 'Missing required fields: selectedEvent, variables, count' });
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!anthropicKey && !openaiKey) {
    return res.status(400).json({
      error: 'No API key configured — set ANTHROPIC_API_KEY or OPENAI_API_KEY in .env',
    });
  }

  const prompt = `You are a game event designer assistant.

World-state schema:
${JSON.stringify(variables, null, 2)}

Reference event:
${JSON.stringify(selectedEvent, null, 2)}

Generate ${count} causally consistent variations of the reference event.
Rules:
- Only use variable names that exist in the world-state schema above.
- Each variation must have at least one trigger condition and one effect.
- Output a JSON array of event objects matching this exact structure.
- Each event: { "name": string, "triggerConditions": Condition[], "effects": Effect[], "followUpEvents": string[] }
- Condition: { "variable": string, "operator": "eq"|"ne"|"lt"|"lte"|"gt"|"gte", "value": number|string|boolean }
- Effect: { "variable": string, "operation": "set"|"add"|"subtract"|"multiply"|"toggle", "value": number|string|boolean }
- Output ONLY the JSON array. No explanation, no markdown fences.`;

  try {
    let events;

    if (anthropicKey) {
      const Anthropic = require('@anthropic-ai/sdk');
      const client = new Anthropic.default({ apiKey: anthropicKey });
      const message = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
      });
      const text = message.content[0].type === 'text' ? message.content[0].text : '';
      events = JSON.parse(text.trim());
    } else {
      const OpenAI = require('openai');
      const client = new OpenAI.default({ apiKey: openaiKey });
      const completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        max_tokens: 2000,
      });
      const text = completion.choices[0]?.message?.content || '[]';
      const parsed = JSON.parse(text);
      events = Array.isArray(parsed) ? parsed : parsed.events || [];
    }

    if (!Array.isArray(events)) {
      return res.status(500).json({ error: 'LLM returned invalid format' });
    }

    return res.json({ events });
  } catch (error) {
    console.error('LLM error:', error);
    return res.status(500).json({ error: error.message || 'LLM call failed' });
  }
});

module.exports = router;
