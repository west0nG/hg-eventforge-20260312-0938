import { useState } from 'react';
import { useProjectStore } from '../../store/projectStore';
import type { Condition, Effect } from '../../types';
import { ConditionRow } from './ConditionRow';
import { EffectRow } from './EffectRow';

export function EventDetailPanel() {
  const { project, selectedEventId, updateEvent, deleteEvent, setSelectedEventId, runAnalysis } =
    useProjectStore();

  const [followUpInput, setFollowUpInput] = useState('');

  if (selectedEventId === null) return null;

  const event = project.events.find((e) => e.id === selectedEventId);
  if (!event) return null;

  const eventIds = project.events.map((e) => e.id);
  const otherEvents = project.events.filter((e) => e.id !== selectedEventId);

  // ---- Helpers ----

  const patch = (partial: Parameters<typeof updateEvent>[1]) => {
    updateEvent(selectedEventId, partial);
  };

  const handleNameChange = (name: string) => {
    patch({ name });
  };

  const handleNameBlur = () => {
    runAnalysis();
  };

  // Conditions
  const handleConditionChange = (index: number, updated: Condition) => {
    const next = event.triggerConditions.map((c, i) => (i === index ? updated : c));
    patch({ triggerConditions: next });
    runAnalysis();
  };

  const handleConditionDelete = (index: number) => {
    const next = event.triggerConditions.filter((_, i) => i !== index);
    patch({ triggerConditions: next });
    runAnalysis();
  };

  const handleAddCondition = () => {
    const newCondition: Condition = { variable: '', operator: 'eq', value: '' };
    patch({ triggerConditions: [...event.triggerConditions, newCondition] });
  };

  // Effects
  const handleEffectChange = (index: number, updated: Effect) => {
    const next = event.effects.map((e, i) => (i === index ? updated : e));
    patch({ effects: next });
    runAnalysis();
  };

  const handleEffectDelete = (index: number) => {
    const next = event.effects.filter((_, i) => i !== index);
    patch({ effects: next });
    runAnalysis();
  };

  const handleAddEffect = () => {
    const newEffect: Effect = { variable: '', operation: 'set', value: '' };
    patch({ effects: [...event.effects, newEffect] });
  };

  // Follow-up events
  const handleRemoveFollowUp = (id: string) => {
    patch({ followUpEvents: event.followUpEvents.filter((fid) => fid !== id) });
    runAnalysis();
  };

  const handleAddFollowUp = (id: string) => {
    if (!id || event.followUpEvents.includes(id)) return;
    patch({ followUpEvents: [...event.followUpEvents, id] });
    setFollowUpInput('');
    runAnalysis();
  };

  // Delete event
  const handleDeleteEvent = () => {
    deleteEvent(selectedEventId);
    setSelectedEventId(null);
  };

  return (
    <div
      className="absolute top-0 right-0 h-full w-90 bg-gray-900 border-l border-gray-700 flex flex-col shadow-2xl z-50"
      style={{ width: '360px' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-700 flex-shrink-0">
        <input
          className="flex-1 bg-transparent text-white font-semibold text-base focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1 py-0.5 min-w-0"
          value={event.name}
          onChange={(e) => handleNameChange(e.target.value)}
          onBlur={handleNameBlur}
          placeholder="Event name"
        />
        <button
          className="text-red-400 hover:text-red-300 transition-colors duration-150 text-xs px-2 py-1 border border-red-700 hover:border-red-500 rounded flex-shrink-0"
          onClick={handleDeleteEvent}
          title="Delete event"
        >
          Delete
        </button>
        <button
          className="text-gray-400 hover:text-white transition-colors text-lg leading-none flex-shrink-0 ml-1"
          onClick={() => setSelectedEventId(null)}
          title="Close"
        >
          ×
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
        {/* Trigger Conditions */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Trigger Conditions
          </h3>
          {event.triggerConditions.length === 0 && (
            <p className="text-xs text-gray-600 italic mb-1">No conditions — always triggers</p>
          )}
          {event.triggerConditions.map((cond, i) => (
            <ConditionRow
              key={i}
              condition={cond}
              variables={project.variables}
              onChange={(updated) => handleConditionChange(i, updated)}
              onDelete={() => handleConditionDelete(i)}
            />
          ))}
          <button
            className="mt-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            onClick={handleAddCondition}
          >
            + Add Condition
          </button>
        </section>

        {/* Effects */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Effects
          </h3>
          {event.effects.length === 0 && (
            <p className="text-xs text-gray-600 italic mb-1">No effects defined</p>
          )}
          {event.effects.map((eff, i) => (
            <EffectRow
              key={i}
              effect={eff}
              variables={project.variables}
              onChange={(updated) => handleEffectChange(i, updated)}
              onDelete={() => handleEffectDelete(i)}
            />
          ))}
          <button
            className="mt-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            onClick={handleAddEffect}
          >
            + Add Effect
          </button>
        </section>

        {/* Follow-Up Events */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Follow-Up Events
          </h3>

          {/* Chips */}
          <div className="flex flex-wrap gap-1 mb-2">
            {event.followUpEvents.map((fid) => {
              const linked = eventIds.includes(fid);
              const linkedEvent = project.events.find((e) => e.id === fid);
              return (
                <span
                  key={fid}
                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                    linked
                      ? 'bg-blue-900 text-blue-200'
                      : 'bg-orange-900 text-orange-300 border border-orange-600'
                  }`}
                >
                  {!linked && <span title="Unknown event ID">⚠</span>}
                  {linkedEvent ? linkedEvent.name : fid}
                  <button
                    className="ml-0.5 text-current opacity-60 hover:opacity-100 leading-none"
                    onClick={() => handleRemoveFollowUp(fid)}
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>

          {/* Add follow-up dropdown */}
          <select
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={followUpInput}
            onChange={(e) => {
              handleAddFollowUp(e.target.value);
            }}
          >
            <option value="" disabled>
              + Link follow-up event…
            </option>
            {otherEvents
              .filter((e) => !event.followUpEvents.includes(e.id))
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
          </select>
        </section>
      </div>

      {/* Footer — event ID */}
      <div className="px-4 py-2 border-t border-gray-800 flex-shrink-0">
        <p className="text-xs text-gray-600 font-mono truncate" title={event.id}>
          ID: {event.id}
        </p>
      </div>
    </div>
  );
}
