import { useState } from 'react';
import type { VariableType, Variable } from '../../types';
import { useProjectStore } from '../../store/projectStore';
import VariableForm from './VariableForm';

const TYPE_BADGE_COLORS: Record<VariableType, string> = {
  boolean: 'bg-purple-700 text-purple-200',
  integer: 'bg-blue-700 text-blue-200',
  float: 'bg-cyan-700 text-cyan-200',
  enum: 'bg-orange-700 text-orange-200',
  string: 'bg-green-700 text-green-200',
};

function computeRefCount(variable: Variable, events: ReturnType<typeof useProjectStore.getState>['project']['events']): number {
  return events.reduce((count, event) => {
    const inConditions = event.triggerConditions.filter((c) => c.variable === variable.name).length;
    const inEffects = event.effects.filter((e) => e.variable === variable.name).length;
    return count + inConditions + inEffects;
  }, 0);
}

export default function SchemaEditor() {
  const { project, addVariable, deleteVariable } = useProjectStore();
  const [showForm, setShowForm] = useState(false);
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});

  const handleAdd = (variable: Omit<Variable, 'id'>) => {
    addVariable(variable);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    const success = deleteVariable(id);
    if (!success) {
      const variable = project.variables.find((v) => v.id === id);
      if (variable) {
        const refCount = computeRefCount(variable, project.events);
        setDeleteErrors((prev) => ({
          ...prev,
          [id]: `Referenced by ${refCount} event${refCount !== 1 ? 's' : ''}`,
        }));
        // Auto-clear error after 3 seconds
        setTimeout(() => {
          setDeleteErrors((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }, 3000);
      }
    }
  };

  const existingNames = project.variables.map((v) => v.name);

  return (
    <div className="flex flex-col h-full bg-gray-900 border-r border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-700">
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Variables</span>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-blue-700 hover:bg-blue-600 active:scale-95 text-white font-medium transition-all duration-150"
          title="Add variable"
        >
          <span className="text-sm leading-none">+</span>
          <span>Add</span>
        </button>
      </div>

      {/* Add Variable Form */}
      {showForm && (
        <div className="p-2 border-b border-gray-700">
          <VariableForm
            existingNames={existingNames}
            onAdd={handleAdd}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Variable List */}
      <div className="flex-1 overflow-y-auto">
        {project.variables.length === 0 && !showForm ? (
          <div className="flex flex-col items-center justify-center h-full px-4 text-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7M4 7c0-2 1-3 3-3h10c2 0 3 1 3 3M4 7h16M8 11h.01M12 11h.01M16 11h.01"
              />
            </svg>
            <p className="text-xs text-gray-500 leading-relaxed">
              Define your world-state<br />variables first
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-1 px-3 py-1 text-xs rounded bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors"
            >
              + Add Variable
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-gray-700/50">
            {project.variables.map((variable) => {
              const refCount = computeRefCount(variable, project.events);
              const deleteError = deleteErrors[variable.id];
              return (
                <li key={variable.id} className="px-3 py-2 hover:bg-gray-700/30 group">
                  <div className="flex items-center gap-2">
                    {/* Type badge */}
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${TYPE_BADGE_COLORS[variable.type]}`}
                    >
                      {variable.type}
                    </span>

                    {/* Name */}
                    <span className="flex-1 text-xs text-gray-100 font-mono truncate" title={variable.name}>
                      {variable.name}
                    </span>

                    {/* Default value */}
                    <span className="text-[10px] text-gray-500 font-mono truncate max-w-[60px]" title={String(variable.defaultValue)}>
                      {String(variable.defaultValue)}
                    </span>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(variable.id)}
                      title={refCount > 0 ? `Referenced by ${refCount} event${refCount !== 1 ? 's' : ''}` : 'Delete variable'}
                      disabled={refCount > 0}
                      className={`shrink-0 w-5 h-5 flex items-center justify-center rounded text-[10px] transition-colors opacity-0 group-hover:opacity-100 ${
                        refCount > 0
                          ? 'text-gray-600 cursor-not-allowed'
                          : 'text-gray-500 hover:text-red-400 hover:bg-red-900/30'
                      }`}
                    >
                      ✕
                    </button>
                  </div>

                  {/* Delete error */}
                  {deleteError && (
                    <p className="mt-1 text-[10px] text-red-400">{deleteError}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
