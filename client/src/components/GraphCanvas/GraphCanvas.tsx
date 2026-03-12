import { useRef } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useD3Graph } from './useD3Graph';

export function GraphCanvas() {
  const {
    project,
    selectedEventId,
    analysisResults,
    addEvent,
    updateEventPosition,
    setSelectedEventId,
  } = useProjectStore();

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useD3Graph(
    svgRef,
    containerRef,
    project.variables,
    project.events,
    analysisResults,
    selectedEventId,
    (nodeId, nodeType) => {
      if (nodeType === 'event') setSelectedEventId(nodeId);
    },
    (nodeId, nodeType) => {
      if (nodeType === 'event') setSelectedEventId(nodeId);
    },
    updateEventPosition
  );

  const handleAddEvent = () => {
    addEvent({
      name: 'Untitled Event',
      triggerConditions: [],
      effects: [],
      followUpEvents: [],
    });
  };

  return (
    <div ref={containerRef} className="relative flex-1 h-full graph-canvas bg-gray-950">
      {project.events.length === 0 && project.variables.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none select-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
          </svg>
          <div className="text-center">
            <p className="text-sm text-gray-500 font-medium">Canvas is empty</p>
            <p className="text-xs text-gray-600 mt-1">Add variables in the left panel, then create events</p>
          </div>
        </div>
      )}
      <svg ref={svgRef} className="w-full h-full" />
      <button
        onClick={handleAddEvent}
        className="absolute top-3 right-3 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 active:scale-95 text-gray-100 text-sm font-medium rounded border border-gray-600 hover:border-gray-500 transition-all duration-150 shadow-sm"
      >
        + New Event
      </button>
    </div>
  );
}
