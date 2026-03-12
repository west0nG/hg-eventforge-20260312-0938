import type { Project, Variable, Event } from '../types';

export function validateProjectSchema(raw: unknown): Project | { error: string } {
  // TODO: implement full validation
  if (!raw || typeof raw !== 'object') {
    return { error: 'Invalid project file: not a JSON object' };
  }
  const obj = raw as Record<string, unknown>;
  if (!obj.meta || !Array.isArray(obj.variables) || !Array.isArray(obj.events)) {
    return { error: 'Invalid project file: missing meta, variables, or events' };
  }
  // Check referential integrity
  const varNames = new Set((obj.variables as Variable[]).map((v) => v.name));
  const eventIds = new Set((obj.events as Event[]).map((e) => e.id));
  for (const event of obj.events as Event[]) {
    for (const cond of event.triggerConditions || []) {
      if (!varNames.has(cond.variable)) {
        return { error: `Event '${event.name}' references undefined variable '${cond.variable}'` };
      }
    }
    for (const effect of event.effects || []) {
      if (!varNames.has(effect.variable)) {
        return { error: `Event '${event.name}' references undefined variable '${effect.variable}'` };
      }
    }
    for (const followUp of event.followUpEvents || []) {
      if (!eventIds.has(followUp)) {
        // This is a warning, not an error for import validation
      }
    }
  }
  return raw as Project;
}

export function serializeForExport(project: Project): Project {
  return {
    ...project,
    events: project.events.map(({ position: _pos, ...event }) => event as Event),
  };
}

export function exportProjectJSON(project: Project): void {
  const data = serializeForExport(project);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eventforge-project.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importProjectFromFile(file: File): Promise<Project | { error: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const raw = JSON.parse(e.target?.result as string);
        resolve(validateProjectSchema(raw));
      } catch {
        resolve({ error: 'Invalid JSON file' });
      }
    };
    reader.onerror = () => resolve({ error: 'Failed to read file' });
    reader.readAsText(file);
  });
}
