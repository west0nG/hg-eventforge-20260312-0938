export function APIKeyConfig() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-gray-800 rounded-lg">
      <h3 className="text-sm font-semibold text-white">API Key Required</h3>
      <p className="text-sm text-gray-300">
        The AI feature requires a server-side API key. Add one of the following to your{' '}
        <code className="bg-gray-700 text-blue-300 px-1 rounded text-xs">.env</code> file in the
        project root:
      </p>
      <pre className="bg-gray-900 text-green-400 text-xs rounded p-3 overflow-x-auto">
        {'ANTHROPIC_API_KEY=sk-ant-...\n# or\nOPENAI_API_KEY=sk-...'}
      </pre>
      <p className="text-xs text-gray-500">
        Restart the server after updating the file. The key is used server-side only and is never
        exposed to the browser.
      </p>
    </div>
  );
}
