import type { Project, Event, Variable, AnalysisResult } from '../types';

export function checkUndefinedReferences(events: Event[], variables: Variable[]): AnalysisResult[] {
  const varNames = new Set(variables.map((v) => v.name));
  const eventIds = new Set(events.map((e) => e.id));
  const results: AnalysisResult[] = [];

  for (const event of events) {
    for (const cond of event.triggerConditions) {
      if (!varNames.has(cond.variable)) {
        results.push({
          severity: 'error',
          eventId: event.id,
          variableId: null,
          message: `Event '${event.name}' trigger references undefined variable '${cond.variable}'`,
          type: 'UNDEFINED_REFERENCE',
        });
      }
    }
    for (const effect of event.effects) {
      if (!varNames.has(effect.variable)) {
        results.push({
          severity: 'error',
          eventId: event.id,
          variableId: null,
          message: `Event '${event.name}' effect references undefined variable '${effect.variable}'`,
          type: 'UNDEFINED_REFERENCE',
        });
      }
    }
    for (const followUp of event.followUpEvents) {
      if (!eventIds.has(followUp)) {
        results.push({
          severity: 'error',
          eventId: event.id,
          variableId: null,
          message: `Event '${event.name}' references follow-up event '${followUp}' not found in graph`,
          type: 'UNDEFINED_REFERENCE',
        });
      }
    }
  }
  return results;
}

export function checkDeadVariables(events: Event[], variables: Variable[]): AnalysisResult[] {
  const referenced = new Set<string>();
  for (const event of events) {
    for (const cond of event.triggerConditions) referenced.add(cond.variable);
    for (const effect of event.effects) referenced.add(effect.variable);
  }
  return variables
    .filter((v) => !referenced.has(v.name))
    .map((v) => ({
      severity: 'warning' as const,
      eventId: null,
      variableId: v.id,
      message: `Variable '${v.name}' is defined but referenced by 0 events`,
      type: 'DEAD_VARIABLE' as const,
    }));
}

export function checkCircularFollowUps(events: Event[]): AnalysisResult[] {
  const adjacency = new Map<string, string[]>();
  for (const event of events) {
    adjacency.set(event.id, event.followUpEvents || []);
  }
  const results: AnalysisResult[] = [];
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(nodeId: string, path: string[]): boolean {
    if (inStack.has(nodeId)) {
      const cycleStart = path.indexOf(nodeId);
      const cycle = path.slice(cycleStart).join(' → ') + ' → ' + nodeId;
      results.push({
        severity: 'error',
        eventId: nodeId,
        variableId: null,
        message: `Circular follow-up detected: ${cycle}`,
        type: 'CIRCULAR_FOLLOW_UP',
      });
      return true;
    }
    if (visited.has(nodeId)) return false;
    visited.add(nodeId);
    inStack.add(nodeId);
    const neighbors = adjacency.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (adjacency.has(neighbor)) {
        dfs(neighbor, [...path, nodeId]);
      }
    }
    inStack.delete(nodeId);
    return false;
  }

  for (const event of events) {
    if (!visited.has(event.id)) {
      dfs(event.id, []);
    }
  }
  return results;
}

export function checkBoundViolations(events: Event[], variables: Variable[]): AnalysisResult[] {
  const varMap = new Map(variables.map((v) => [v.name, v]));
  const results: AnalysisResult[] = [];
  for (const event of events) {
    for (const effect of event.effects) {
      if (effect.operation === 'set') {
        const variable = varMap.get(effect.variable);
        if (variable && (variable.type === 'integer' || variable.type === 'float')) {
          const val = Number(effect.value);
          if (variable.min !== undefined && val < variable.min) {
            results.push({
              severity: 'warning',
              eventId: event.id,
              variableId: variable.id,
              message: `Event '${event.name}' sets '${effect.variable}' to ${val}, below declared min (${variable.min})`,
              type: 'BOUND_VIOLATION',
            });
          }
          if (variable.max !== undefined && val > variable.max) {
            results.push({
              severity: 'warning',
              eventId: event.id,
              variableId: variable.id,
              message: `Event '${event.name}' sets '${effect.variable}' to ${val}, above declared max (${variable.max})`,
              type: 'BOUND_VIOLATION',
            });
          }
        }
      }
    }
  }
  return results;
}

export function runFullAnalysis(project: Project): AnalysisResult[] {
  const { events, variables } = project;
  return [
    ...checkUndefinedReferences(events, variables),
    ...checkDeadVariables(events, variables),
    ...checkCircularFollowUps(events),
    ...checkBoundViolations(events, variables),
  ];
}
