import type { Variable, Event, AnalysisResult, D3Node, D3Link } from '../../types';

export function buildD3Graph(
  variables: Variable[],
  events: Event[],
  analysisResults: AnalysisResult[],
  selectedEventId: string | null
): { nodes: D3Node[]; links: D3Link[] } {
  const nodes: D3Node[] = [];
  const links: D3Link[] = [];

  // Build variable id lookup by name
  const varIdByName = new Map<string, string>();
  for (const v of variables) {
    varIdByName.set(v.name, v.id);
  }

  // Build set of valid event ids
  const eventIdSet = new Set<string>(events.map((e) => e.id));

  // Create variable nodes
  for (const v of variables) {
    nodes.push({
      id: `var-${v.id}`,
      label: v.name,
      nodeType: 'variable',
      cssClass: 'normal',
    });
  }

  // Create event nodes
  for (const e of events) {
    let cssClass = 'normal';
    if (selectedEventId === e.id) {
      cssClass = 'selected';
    } else {
      const hasError = analysisResults.some(
        (r) => r.severity === 'error' && r.eventId === e.id
      );
      if (hasError) {
        cssClass = 'error';
      } else {
        const hasWarning = analysisResults.some(
          (r) => r.severity === 'warning' && r.eventId === e.id
        );
        if (hasWarning) {
          cssClass = 'warning';
        }
      }
    }

    nodes.push({
      id: e.id,
      label: e.name,
      nodeType: 'event',
      cssClass,
    });
  }

  // Create links
  for (const e of events) {
    // triggerConditions: variable → event (reads)
    for (const cond of e.triggerConditions) {
      const varId = varIdByName.get(cond.variable);
      if (varId !== undefined) {
        links.push({
          source: `var-${varId}`,
          target: e.id,
          linkType: 'reads',
        });
      }
    }

    // effects: event → variable (writes)
    for (const effect of e.effects) {
      const varId = varIdByName.get(effect.variable);
      if (varId !== undefined) {
        links.push({
          source: e.id,
          target: `var-${varId}`,
          linkType: 'writes',
        });
      }
    }

    // followUpEvents: event → event (followup)
    for (const followUpId of e.followUpEvents) {
      if (eventIdSet.has(followUpId)) {
        links.push({
          source: e.id,
          target: followUpId,
          linkType: 'followup',
        });
      }
    }
  }

  return { nodes, links };
}

export function getVariableReferenceCount(varName: string, events: Event[]): number {
  let count = 0;
  for (const event of events) {
    for (const cond of event.triggerConditions) {
      if (cond.variable === varName) count++;
    }
    for (const effect of event.effects) {
      if (effect.variable === varName) count++;
    }
  }
  return count;
}
