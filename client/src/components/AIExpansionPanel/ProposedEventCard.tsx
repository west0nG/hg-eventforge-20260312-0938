import type { ProposedEvent } from '../../types';

interface ProposedEventCardProps {
  event: ProposedEvent;
  onAccept: (event: ProposedEvent) => void;
  onDismiss: () => void;
}

const OPERATOR_LABELS: Record<string, string> = {
  eq: '==',
  ne: '!=',
  lt: '<',
  lte: '<=',
  gt: '>',
  gte: '>=',
};

const OPERATION_LABELS: Record<string, string> = {
  set: ':=',
  add: '+=',
  subtract: '-=',
  multiply: '*=',
  toggle: 'toggle',
};

export function ProposedEventCard({ event, onAccept, onDismiss }: ProposedEventCardProps) {
  const hasWarnings = event.validationWarnings && event.validationWarnings.length > 0;
  const hasFollowUps = event.followUpEvents && event.followUpEvents.length > 0;

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-white leading-tight">{event.name}</h4>
        {hasWarnings && (
          <span className="shrink-0 bg-yellow-500/20 text-yellow-400 text-xs font-medium px-2 py-0.5 rounded border border-yellow-500/30">
            {event.validationWarnings!.length} warning{event.validationWarnings!.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Validation Warnings */}
      {hasWarnings && (
        <div className="flex flex-col gap-1">
          {event.validationWarnings!.map((warning, i) => (
            <div
              key={i}
              className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded px-2 py-1.5"
            >
              <span className="text-yellow-400 text-xs shrink-0 mt-0.5">⚠</span>
              <span className="text-yellow-300 text-xs">{warning}</span>
            </div>
          ))}
        </div>
      )}

      {/* Trigger Conditions */}
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">
          Trigger Conditions
        </p>
        {event.triggerConditions.length === 0 ? (
          <p className="text-xs text-gray-500 italic">None (always fires)</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {event.triggerConditions.map((cond, i) => (
              <li key={i} className="flex items-center gap-1.5 font-mono text-xs">
                <span className="text-blue-300">{cond.variable}</span>
                <span className="text-gray-400">{OPERATOR_LABELS[cond.operator] ?? cond.operator}</span>
                <span className="text-green-300">{String(cond.value)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Effects */}
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">
          Effects
        </p>
        {event.effects.length === 0 ? (
          <p className="text-xs text-gray-500 italic">No effects</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {event.effects.map((effect, i) => (
              <li key={i} className="flex items-center gap-1.5 font-mono text-xs">
                <span className="text-purple-300">{effect.variable}</span>
                <span className="text-gray-400">{OPERATION_LABELS[effect.operation] ?? effect.operation}</span>
                <span className="text-orange-300">{String(effect.value)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Follow-up Events */}
      {hasFollowUps && (
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">
            Follow-up Events
          </p>
          <ul className="flex flex-col gap-1">
            {event.followUpEvents.map((id, i) => (
              <li key={i} className="text-xs text-cyan-300 font-mono">
                → {id}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-1">
        <button
          onClick={() => onAccept(event)}
          className="flex-1 bg-green-700 hover:bg-green-600 active:scale-95 text-white text-xs font-medium rounded px-3 py-1.5 transition-all duration-150"
        >
          Accept
        </button>
        <button
          onClick={onDismiss}
          className="flex-1 bg-gray-700 hover:bg-gray-600 active:scale-95 text-gray-200 text-xs font-medium rounded px-3 py-1.5 transition-all duration-150"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
