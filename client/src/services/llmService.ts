import type { Event, Variable, ProposedEvent, GenerateVariationsRequest } from '../types';

export async function generateVariations(
  selectedEvent: Event,
  variables: Variable[],
  count: number
): Promise<ProposedEvent[]> {
  const body: GenerateVariationsRequest = { selectedEvent, variables, count };
  const response = await fetch('/api/llm/generate-variations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const events: ProposedEvent[] = data.events || [];

  // Run client-side validation for each proposed event
  return events.map((event) => ({
    ...event,
    validationWarnings: validateProposedEvent(event, variables),
  }));
}

export function validateProposedEvent(event: ProposedEvent, variables: Variable[]): string[] {
  const varNames = new Set(variables.map((v) => v.name));
  const warnings: string[] = [];
  for (const cond of event.triggerConditions || []) {
    if (!varNames.has(cond.variable)) {
      warnings.push(`References undefined variable '${cond.variable}' — not in schema`);
    }
  }
  for (const effect of event.effects || []) {
    if (!varNames.has(effect.variable)) {
      warnings.push(`References undefined variable '${effect.variable}' — not in schema`);
    }
  }
  return warnings;
}
