import type { Condition, ConditionOperator, Variable } from '../../types';

interface ConditionRowProps {
  condition: Condition;
  variables: Variable[];
  onChange: (updated: Condition) => void;
  onDelete: () => void;
}

const OPERATOR_LABELS: Record<ConditionOperator, string> = {
  eq: '=',
  ne: '≠',
  lt: '<',
  lte: '≤',
  gt: '>',
  gte: '≥',
};

export function ConditionRow({ condition, variables, onChange, onDelete }: ConditionRowProps) {
  const variableNames = variables.map((v) => v.name);
  const isUnknownVar = condition.variable !== '' && !variableNames.includes(condition.variable);

  const selectedVar = variables.find((v) => v.name === condition.variable);
  const isNumeric = selectedVar?.type === 'integer' || selectedVar?.type === 'float';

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
          value={condition.variable}
          onChange={(e) => onChange({ ...condition, variable: e.target.value })}
        >
          {condition.variable === '' && (
            <option value="" disabled>
              Select variable…
            </option>
          )}
          {isUnknownVar && (
            <option value={condition.variable} className="text-orange-400">
              ⚠ {condition.variable}
            </option>
          )}
          {variableNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Operator dropdown */}
      <select
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 w-14"
        value={condition.operator}
        onChange={(e) =>
          onChange({ ...condition, operator: e.target.value as ConditionOperator })
        }
      >
        {(Object.keys(OPERATOR_LABELS) as ConditionOperator[]).map((op) => (
          <option key={op} value={op}>
            {OPERATOR_LABELS[op]}
          </option>
        ))}
      </select>

      {/* Value input */}
      <input
        type={isNumeric ? 'number' : 'text'}
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 w-20"
        value={String(condition.value)}
        onChange={(e) => {
          const raw = e.target.value;
          const parsed = isNumeric ? (raw === '' ? '' : Number(raw)) : raw;
          onChange({ ...condition, value: parsed as string | number });
        }}
        placeholder="value"
      />

      {/* Delete button */}
      <button
        className="text-gray-500 hover:text-red-400 transition-colors px-1 text-base leading-none flex-shrink-0"
        onClick={onDelete}
        title="Remove condition"
      >
        ×
      </button>
    </div>
  );
}
