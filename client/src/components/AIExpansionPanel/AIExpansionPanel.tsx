import { useState, useCallback } from 'react';
import type { ProposedEvent } from '../../types';
import { useProjectStore } from '../../store/projectStore';
import { generateVariations } from '../../services/llmService';
import { APIKeyConfig } from './APIKeyConfig';
import { ProposedEventCard } from './ProposedEventCard';

export function AIExpansionPanel() {
  const { project, selectedEventId, addEvent } = useProjectStore();
  const [candidates, setCandidates] = useState<ProposedEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverKeyMissing, setServerKeyMissing] = useState(false);
  const [count, setCount] = useState(3);
  const [allDismissed, setAllDismissed] = useState(false);

  const selectedEvent = selectedEventId
    ? project.events.find((e) => e.id === selectedEventId) ?? null
    : null;

  const handleGenerate = useCallback(async () => {
    if (!selectedEvent) return;
    setIsLoading(true);
    setError(null);
    setAllDismissed(false);
    setCandidates([]);
    try {
      const results = await generateVariations(selectedEvent, project.variables, count);
      setCandidates(results);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed';
      // Detect missing server-side API key (server returns 400 with this message)
      if (msg.toLowerCase().includes('api key') || msg.includes('400')) {
        setServerKeyMissing(true);
      } else {
        setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedEvent, project.variables, count]);

  const handleAccept = useCallback(
    (event: ProposedEvent) => {
      addEvent({
        name: event.name,
        triggerConditions: event.triggerConditions,
        effects: event.effects,
        followUpEvents: event.followUpEvents,
      });
      setCandidates((prev) => {
        const next = prev.filter((c) => c !== event);
        if (next.length === 0) setAllDismissed(true);
        return next;
      });
    },
    [addEvent]
  );

  const handleDismiss = useCallback((event: ProposedEvent) => {
    setCandidates((prev) => {
      const next = prev.filter((c) => c !== event);
      if (next.length === 0) setAllDismissed(true);
      return next;
    });
  }, []);

  // Server key missing — show configuration instructions
  if (serverKeyMissing) {
    return (
      <div className="flex flex-col h-full bg-gray-900">
        <div className="px-4 pt-4 pb-3 border-b border-gray-700 shrink-0">
          <h2 className="text-sm font-semibold text-white">AI Event Generator</h2>
        </div>
        <div className="flex-1 flex flex-col p-4 gap-3">
          <APIKeyConfig />
          <button
            onClick={() => setServerKeyMissing(false)}
            className="text-xs text-blue-400 hover:text-blue-300 underline text-left transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 overflow-y-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-700 shrink-0">
        <h2 className="text-sm font-semibold text-white">AI Event Generator</h2>
      </div>

      <div className="flex flex-col gap-4 p-4">
        {/* No event selected */}
        {!selectedEvent ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <p className="text-sm text-gray-500">
              Select an event on the graph<br />to generate AI variations
            </p>
          </div>
        ) : (
          <>
            {/* Selected event info */}
            <div className="bg-gray-800 rounded-lg px-3 py-2">
              <p className="text-xs text-gray-400 mb-0.5">Selected Event</p>
              <p className="text-sm font-medium text-white">{selectedEvent.name}</p>
            </div>

            {/* Count control */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400">
                Variations to generate: <span className="text-white font-medium">{count}</span>
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-600">
                <span>1</span>
                <span>5</span>
              </div>
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-500 active:scale-95 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:active:scale-100 text-white text-sm font-medium rounded px-4 py-2 transition-all duration-150 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Generating…
                </>
              ) : (
                'Generate Variations'
              )}
            </button>

            {/* Error */}
            {error && (
              <div className="bg-red-900/40 border border-red-700 rounded px-3 py-2">
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            {/* All dismissed/accepted prompt */}
            {allDismissed && candidates.length === 0 && !isLoading && (
              <div className="text-center py-4">
                <p className="text-sm text-gray-400 mb-2">Generate more variations?</p>
                <button
                  onClick={handleGenerate}
                  className="bg-gray-700 hover:bg-gray-600 text-white text-xs font-medium rounded px-3 py-1.5 transition-colors"
                >
                  Generate again
                </button>
              </div>
            )}

            {/* Candidate cards */}
            {candidates.length > 0 && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-gray-400">
                  {candidates.length} proposed event{candidates.length > 1 ? 's' : ''}
                </p>
                {candidates.map((candidate, i) => (
                  <ProposedEventCard
                    key={i}
                    event={candidate}
                    onAccept={handleAccept}
                    onDismiss={() => handleDismiss(candidate)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
