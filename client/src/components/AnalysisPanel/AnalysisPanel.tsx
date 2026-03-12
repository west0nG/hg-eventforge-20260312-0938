import { useProjectStore } from '../../store/projectStore';
import type { AnalysisResult } from '../../types';

const SEVERITY_DOT: Record<AnalysisResult['severity'], string> = {
  error: 'bg-red-500',
  warning: 'bg-yellow-400',
  info: 'bg-blue-400',
};

function severityDot(severity: AnalysisResult['severity']) {
  return (
    <span
      className={`mt-1.5 shrink-0 w-2 h-2 rounded-full ${SEVERITY_DOT[severity]}`}
      aria-hidden="true"
    />
  );
}

function severityOrder(severity: AnalysisResult['severity']): number {
  switch (severity) {
    case 'error':
      return 0;
    case 'warning':
      return 1;
    case 'info':
      return 2;
  }
}

interface AnalysisPanelProps {
  onClose: () => void;
}

export function AnalysisPanel({ onClose }: AnalysisPanelProps) {
  const analysisResults = useProjectStore((s) => s.analysisResults);
  const setSelectedEventId = useProjectStore((s) => s.setSelectedEventId);

  if (analysisResults.length === 0) return null;

  const sorted = [...analysisResults].sort(
    (a, b) => severityOrder(a.severity) - severityOrder(b.severity)
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 border-t border-gray-700 shadow-2xl max-h-64 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700 shrink-0">
        <span className="text-sm font-semibold text-white">
          Analysis Results ({analysisResults.length} issue{analysisResults.length !== 1 ? 's' : ''})
        </span>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white text-lg leading-none px-1"
          aria-label="Close analysis panel"
        >
          ✕
        </button>
      </div>

      {/* Scrollable list */}
      <div className="overflow-y-auto flex-1">
        <ul className="divide-y divide-gray-800">
          {sorted.map((result, idx) => (
            <li key={idx} className="flex items-start gap-3 px-4 py-2 hover:bg-gray-800 transition-colors duration-100">
              {severityDot(result.severity)}
              <span className="text-sm text-gray-200 flex-1">{result.message}</span>
              {result.eventId && (
                <button
                  onClick={() => setSelectedEventId(result.eventId as string)}
                  className="text-xs text-blue-400 hover:text-blue-300 shrink-0 underline"
                >
                  Jump to
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
