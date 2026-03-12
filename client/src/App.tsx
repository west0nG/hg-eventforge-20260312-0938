import './index.css'
import Toolbar from './components/Toolbar'
import SchemaEditor from './components/SchemaEditor/SchemaEditor'
import { GraphCanvas } from './components/GraphCanvas/GraphCanvas'
import { EventDetailPanel } from './components/EventDetailPanel/EventDetailPanel'
import { AnalysisPanel } from './components/AnalysisPanel/AnalysisPanel'
import { AIExpansionPanel } from './components/AIExpansionPanel/AIExpansionPanel'
import { useProjectStore } from './store/projectStore'

function App() {
  const setAnalysisResults = useProjectStore((s) => s.setAnalysisResults)

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-950 text-gray-100">
      <Toolbar />
      <div className="flex flex-1 min-h-0">
        {/* Left sidebar */}
        <div className="w-72 flex-shrink-0 border-r border-gray-800 overflow-y-auto">
          <SchemaEditor />
        </div>
        {/* Center: canvas */}
        <div className="flex flex-col flex-1 min-w-0">
          <div className="relative flex-1 min-h-0">
            <GraphCanvas />
            <EventDetailPanel />
          </div>
        </div>
        {/* Right panel */}
        <div className="w-80 flex-shrink-0 border-l border-gray-800 overflow-y-auto">
          <AIExpansionPanel />
        </div>
      </div>
      {/* Analysis panel: fixed overlay at bottom, self-hides when no results */}
      <AnalysisPanel onClose={() => setAnalysisResults([])} />
    </div>
  )
}

export default App
