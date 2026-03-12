export type VariableType = 'boolean' | 'integer' | 'float' | 'enum' | 'string';

export interface Variable {
  id: string;
  name: string;
  type: VariableType;
  defaultValue: string | number | boolean;
  min?: number;
  max?: number;
  enumValues?: string[];
}

export type ConditionOperator = 'eq' | 'ne' | 'lt' | 'lte' | 'gt' | 'gte';

export interface Condition {
  variable: string;
  operator: ConditionOperator;
  value: string | number | boolean;
}

export type EffectOperation = 'set' | 'add' | 'subtract' | 'multiply' | 'toggle';

export interface Effect {
  variable: string;
  operation: EffectOperation;
  value: string | number | boolean;
}

export interface Event {
  id: string;
  name: string;
  triggerConditions: Condition[];
  effects: Effect[];
  followUpEvents: string[];
  position?: { x: number; y: number };
}

export interface ProjectMeta {
  name: string;
  version: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  meta: ProjectMeta;
  variables: Variable[];
  events: Event[];
}

export type AnalysisSeverity = 'error' | 'warning' | 'info';
export type AnalysisType =
  | 'UNDEFINED_REFERENCE'
  | 'DEAD_VARIABLE'
  | 'CIRCULAR_FOLLOW_UP'
  | 'BOUND_VIOLATION';

export interface AnalysisResult {
  severity: AnalysisSeverity;
  eventId: string | null;
  variableId: string | null;
  message: string;
  type: AnalysisType;
}

export interface ProposedEvent {
  name: string;
  triggerConditions: Condition[];
  effects: Effect[];
  followUpEvents: string[];
  validationWarnings?: string[];
}

export interface D3Node {
  id: string;
  label: string;
  nodeType: 'event' | 'variable';
  cssClass: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface D3Link {
  source: string;
  target: string;
  linkType: 'reads' | 'writes' | 'followup';
}

export interface GenerateVariationsRequest {
  selectedEvent: Event;
  variables: Variable[];
  count: number;
}

export interface GenerateVariationsResponse {
  events: ProposedEvent[];
}
