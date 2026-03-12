import { useState } from 'react';
import type { VariableType, Variable } from '../../types';

interface VariableFormProps {
  existingNames: string[];
  onAdd: (variable: Omit<Variable, 'id'>) => void;
  onCancel: () => void;
}

const TYPE_OPTIONS: VariableType[] = ['boolean', 'integer', 'float', 'enum', 'string'];

export default function VariableForm({ existingNames, onAdd, onCancel }: VariableFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<VariableType>('boolean');
  const [defaultValue, setDefaultValue] = useState('false');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [error, setError] = useState('');

  const handleTypeChange = (newType: VariableType) => {
    setType(newType);
    setError('');
    // Reset default value when type changes
    if (newType === 'boolean') setDefaultValue('false');
    else if (newType === 'integer' || newType === 'float') setDefaultValue('0');
    else setDefaultValue('');
  };

  const validate = (): boolean => {
    if (!name.trim()) {
      setError('Name is required.');
      return false;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      setError('Name may only contain letters, digits, and underscores.');
      return false;
    }
    if (existingNames.includes(name)) {
      setError(`Variable "${name}" already exists.`);
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    let parsedDefault: string | number | boolean = defaultValue;
    if (type === 'boolean') {
      parsedDefault = defaultValue === 'true';
    } else if (type === 'integer') {
      parsedDefault = parseInt(defaultValue, 10) || 0;
    } else if (type === 'float') {
      parsedDefault = parseFloat(defaultValue) || 0;
    }

    const variable: Omit<Variable, 'id'> = {
      name,
      type,
      defaultValue: parsedDefault,
      ...(type === 'integer' || type === 'float'
        ? {
            ...(min !== '' ? { min: parseFloat(min) } : {}),
            ...(max !== '' ? { max: parseFloat(max) } : {}),
          }
        : {}),
    };

    onAdd(variable);
  };

  const showNumericBounds = type === 'integer' || type === 'float';

  return (
    <form onSubmit={handleSubmit} className="p-3 bg-gray-800 rounded border border-gray-600 flex flex-col gap-2">
      {/* Name */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => { setName(e.target.value); setError(''); }}
          placeholder="my_variable"
          className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-blue-500"
          autoFocus
        />
      </div>

      {/* Type */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Type</label>
        <select
          value={type}
          onChange={(e) => handleTypeChange(e.target.value as VariableType)}
          className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-blue-500"
        >
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Default Value */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Default Value</label>
        {type === 'boolean' ? (
          <select
            value={defaultValue}
            onChange={(e) => setDefaultValue(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-blue-500"
          >
            <option value="false">false</option>
            <option value="true">true</option>
          </select>
        ) : (
          <input
            type={showNumericBounds ? 'number' : 'text'}
            value={defaultValue}
            onChange={(e) => setDefaultValue(e.target.value)}
            placeholder={showNumericBounds ? '0' : ''}
            className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-blue-500"
          />
        )}
      </div>

      {/* Min / Max (numeric types only) */}
      {showNumericBounds && (
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-xs text-gray-400 mb-1">Min</label>
            <input
              type="number"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              placeholder="—"
              className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-400 mb-1">Max</label>
            <input
              type="number"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              placeholder="—"
              className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}

      {/* Actions */}
      <div className="flex gap-2 justify-end mt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1 text-xs rounded bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-3 py-1 text-xs rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
        >
          Add
        </button>
      </div>
    </form>
  );
}
