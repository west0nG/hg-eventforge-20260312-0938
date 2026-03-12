import { useRef, useState, useEffect } from 'react';
import { useProjectStore } from '../store/projectStore';

export default function Toolbar() {
  const store = useProjectStore();
  const { analysisResults } = store;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [savedToast, setSavedToast] = useState(false);

  const errorCount = analysisResults.filter((r) => r.severity === 'error').length;
  const warningCount = analysisResults.filter((r) => r.severity === 'warning').length;

  const badgeCount = errorCount > 0 ? errorCount : warningCount > 0 ? warningCount : 0;
  const badgeColor = errorCount > 0 ? 'bg-red-500' : 'bg-yellow-500';

  const handleNewProject = () => {
    if (confirm('Create a new project? Unsaved changes will be lost.')) {
      store.newProject();
    }
  };

  const handleLoadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await store.importProject(file);
    }
    // Reset input so same file can be re-loaded
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = () => {
    // Zustand persist handles auto-save; just show a toast
    setSavedToast(true);
  };

  useEffect(() => {
    if (savedToast) {
      const timer = setTimeout(() => setSavedToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [savedToast]);

  const handleExport = () => {
    store.exportProject();
  };

  const handleAnalyze = () => {
    store.runAnalysis();
  };

  // Keyboard shortcut: Cmd+Shift+A
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        store.runAnalysis();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [store]);

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-900 border-b border-gray-700 select-none">
      {/* App title */}
      <div className="flex items-center gap-1.5 mr-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
          <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.298.01-.59-.015-.876a4 4 0 10-3.97 0A10.96 10.96 0 008 14h4z" />
        </svg>
        <span className="text-blue-400 font-bold text-sm tracking-wide">EventForge</span>
      </div>

      {/* New Project */}
      <button
        onClick={handleNewProject}
        className="px-3 py-1.5 text-xs font-medium rounded bg-gray-700 hover:bg-gray-600 text-gray-200 transition-colors duration-150"
      >
        New Project
      </button>

      {/* Load JSON */}
      <button
        onClick={handleLoadClick}
        className="px-3 py-1.5 text-xs font-medium rounded bg-gray-700 hover:bg-gray-600 text-gray-200 transition-colors duration-150"
      >
        Load JSON
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Save */}
      <button
        onClick={handleSave}
        className="px-3 py-1.5 text-xs font-medium rounded bg-gray-700 hover:bg-gray-600 text-gray-200 transition-colors duration-150"
      >
        {savedToast ? (
          <span className="text-green-400">Saved</span>
        ) : (
          'Save'
        )}
      </button>

      {/* Export JSON */}
      <button
        onClick={handleExport}
        className="px-3 py-1.5 text-xs font-medium rounded bg-gray-700 hover:bg-gray-600 text-gray-200 transition-colors duration-150"
      >
        Export JSON
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Analyze */}
      <button
        onClick={handleAnalyze}
        className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-blue-700 hover:bg-blue-600 active:scale-95 text-white transition-all duration-150"
        title="Analyze (Cmd+Shift+A)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-3.5 h-3.5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
        Analyze
        <span className="text-gray-400 text-[10px] hidden sm:inline">⌘⇧A</span>
        {badgeCount > 0 && (
          <span
            className={`absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center ${badgeColor}`}
          >
            {badgeCount}
          </span>
        )}
      </button>
    </div>
  );
}
