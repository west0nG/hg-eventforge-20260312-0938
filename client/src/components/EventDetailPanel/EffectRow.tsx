import type { Effect, EffectOperation, Variable } from '../../types';

interface EffectRowProps {
  effect: Effect;
  variables: Variable[];
  onChange: (updated: Effect) => void;
  onDelete: () => void;
}

const OPERATION_LABELS: Record<EffectOperation, string> = {
  set: ':=',
  add: '+',
  subtract: '−',
  multiply: '×',
  toggle: '⇄',
};

export function EffectRow({ effect, variables, onChange, onDelete }: EffectRowProps) {
  const variableNames = variables.map((v) => v.name);
  const isUnknownVar = effect.variable !== '' && !variableNames.includes(effect.variable);

  const selectedVar = variables.find((v) => v.name === effect.variable);
  const isNumeric = selectedVar?.type === 'integer' || selectedVar?.type === 'float';
  const isToggle = effect.operation === 'toggle';

  return (
    <div className="flex items-center gap-1 py-1">
      {/* Variable dropdown */}
      <div className="relative flex-1 min-w-0">
        <select
          className={`w-full bg-gray-800 border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            isUnknownVar
              ? 'border-orange-500 text-orange-400'
              : 'border-gray-600 text-gray-200'
          }`}
          value={effect.variable}
          onChange={(e) => onChange({ ...effect, variable: e.target.value })}
        >
          {effect.variable === '' && (
            <option value="" disabled>
              Select variable…
            </option>
          )}
          {isUnknownVar && (
            <option value={effect.variable} className="text-orange-400">
              ⚠ {effect.variable}
            </option>
          )}
          {variableNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Operation dropdown */}
      <select
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 w-16"
        value={effect.operation}
        onChange={(e) =>
          onChange({ ...effect, operation: e.target.value as EffectOperation })
        }
      >
        {(Object.keys(OPERATION_LABELS) as EffectOperation[]).map((op) => (
          <option key={op} value={op}>
            {OPERATION_LABELS[op]}
          </option>
        ))}
      </select>

      {/* Value input — hidden for toggle */}
      {!isToggle && (
        <input
          type={isNumeric ? 'number' : 'text'}
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 w-20"
          value={String(effect.value)}
          onChange={(e) => {
            const raw = e.target.value;
            const parsed = isNumeric ? (raw === '' ? '' : Number(raw)) : raw;
            onChange({ ...effect, value: parsed as string | number });
          }}
          placeholder="value"
        />
      )}

      {/* Spacer when value hidden so layout is stable */}
      {isToggle && <div className="w-20" />}

      {/* Delete button */}
      <button
        className="text-gray-500 hover:text-red-400 transition-colors px-1 text-base leading-none flex-shrink-0"
        onClick={onDelete}
        title="Remove effect"
      >
        ×
      </button>
    </div>
  );
}
