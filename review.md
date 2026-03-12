# Project Review

## Product Type: web_app

## Verdict: ISSUES_FOUND

## Structure Check

All expected files are present:

- `client/src/types/index.ts` — present
- `client/src/utils/ids.ts` — present
- `client/src/services/persistence.ts` — present
- `client/src/services/analyzer.ts` — present
- `client/src/services/llmService.ts` — present
- `client/src/store/projectStore.ts` — present
- `client/src/components/Toolbar.tsx` — present
- `client/src/components/SchemaEditor/SchemaEditor.tsx` — present
- `client/src/components/SchemaEditor/VariableForm.tsx` — present
- `client/src/components/GraphCanvas/GraphCanvas.tsx` — present
- `client/src/components/GraphCanvas/useD3Graph.ts` — present
- `client/src/components/GraphCanvas/graphHelpers.ts` — present
- `client/src/components/EventDetailPanel/EventDetailPanel.tsx` — present
- `client/src/components/EventDetailPanel/ConditionRow.tsx` — present
- `client/src/components/EventDetailPanel/EffectRow.tsx` — present
- `client/src/components/AnalysisPanel/AnalysisPanel.tsx` — present
- `client/src/components/AIExpansionPanel/AIExpansionPanel.tsx` — present
- `client/src/components/AIExpansionPanel/ProposedEventCard.tsx` — present
- `client/src/components/AIExpansionPanel/APIKeyConfig.tsx` — present
- `client/src/App.tsx` — present
- `client/src/main.tsx` — present
- `client/src/index.css` — present
- `client/vite.config.ts` — present
- `server/index.js` — present
- `server/routes/llm.js` — present
- `.env.example` — present, lists `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, and `PORT`

Note: `.env.example` is at `demo/.env.example` (root of demo dir), not in `server/`. The server's `dotenv` call (`require('dotenv').config()`) with no path argument loads from the process cwd, so it only works if the server is started from `demo/` (which `npm run dev:server` does correctly via `cd server && node index.js` — wait, that cds INTO server, so `.env` should be placed in `demo/server/` or the path must be specified). See Issues section.

## Integration Check

### Project Store — localStorage + FileReader + Blob download
- Zustand store with `persist` middleware, key `eventforge-project`, serializes only `project` state. Correct.
- `exportProjectJSON`: uses `Blob` + `URL.createObjectURL` + anchor click. Correct.
- `importProjectFromFile`: uses `FileReader.readAsText` + `JSON.parse` + `validateProjectSchema`. Correct.
- No external credentials. Correct.

### World-State Schema Editor — Pure React + Zustand
- `SchemaEditor.tsx` and `VariableForm.tsx` are pure React components reading/writing to Zustand store. No external calls. Correct.
- Variable name uniqueness enforced in `VariableForm`. Correct.
- Delete blocked when variable is referenced by events (referential integrity). Correct.

### Event Graph Editor — D3.js client-side
- `useD3Graph.ts` uses D3 force simulation with `forceLink`, `forceManyBody`, `forceCenter`, `forceCollide`. Correct.
- Node drag saves position to store via `onPositionUpdate`. Correct.
- CSS classes updated independently of full graph re-init on selection/analysis changes. Correct.
- `graphHelpers.ts` correctly builds nodes (event + variable) and links (reads, writes, followup). Correct.

### Consistency Analyzer — Pure TypeScript client-side
- `checkUndefinedReferences`: checks condition/effect variables against schema, follow-up IDs against event set. Correct.
- `checkDeadVariables`: detects variables unreferenced by any event. Correct.
- `checkCircularFollowUps`: DFS cycle detection on follow-up graph. Correct.
- `checkBoundViolations`: checks `set` effects against declared `min`/`max` on numeric variables. Correct.
- `runFullAnalysis` composes all four checks. Correct.

### AI Expansion Panel (client) — Renders candidates, calls server proxy
- `AIExpansionPanel.tsx` calls `generateVariations` from `llmService.ts`. Correct.
- `generateVariations` calls `POST /api/llm/generate-variations` with `selectedEvent`, `variables`, `count`. Correct.
- Client-side `validateProposedEvent` runs on returned events, adds `validationWarnings`. Correct.
- `ProposedEventCard` renders conditions/effects with accept/dismiss actions. Correct.
- Accept adds the event to the project store via `addEvent`. Correct.
- **ISSUE**: `APIKeyConfig` collects an API key from the user and stores it in `localStorage`, but `llmService.ts` never sends this key to the server in the request (no `Authorization` header, no body field). The stored key is purely decorative — the server reads its own env vars. This means the UI misleads users into thinking their entered key is used for API calls when it is not. The provider display in the header is cosmetic only. This is a non-blocking UX/design discrepancy.

### AI Expansion Panel (server proxy) — Reads env vars, real SDK calls
- `server/routes/llm.js` reads `process.env.ANTHROPIC_API_KEY` and `process.env.OPENAI_API_KEY`. No hardcoded credentials. Correct.
- If neither key is present, returns HTTP 400 with a clear message. Correct.
- Anthropic branch: uses `@anthropic-ai/sdk`, calls `client.messages.create` with `claude-haiku-4-5-20251001`. Real SDK call. Correct.
- OpenAI branch: uses `openai` SDK, calls `client.chat.completions.create` with `gpt-4o-mini` and `response_format: json_object`. Real SDK call. Correct.
- Error handling: wraps in try/catch, returns HTTP 500 with error message. Correct.
- LLM output validation: checks `Array.isArray(events)`, returns 500 on invalid format. Correct.

## Functionality Check

### Module: Project Store
- `newProject`, `loadProject`, `exportProject`, `importProject` — all implemented and wired in Toolbar. Correct.
- `addVariable`, `updateVariable`, `deleteVariable` (with referential guard) — correct.
- `addEvent`, `updateEvent`, `deleteEvent` (cascades removal from followUpEvents), `updateEventPosition` — correct.
- `runAnalysis` / `setAnalysisResults` — correct.

### Module: Toolbar
- New Project with confirmation dialog. Correct.
- Load JSON via hidden file input. Correct.
- Save button shows "Saved" toast (Zustand persist handles actual autosave). Correct.
- Export JSON triggers Blob download. Correct.
- Analyze button with Cmd+Shift+A keyboard shortcut. Correct.
- Analysis badge showing error/warning count with color. Correct.

### Module: SchemaEditor
- Variable list with type badges, default value display, ref-count-aware delete. Correct.
- VariableForm validates name uniqueness and character set, handles all five types (boolean, integer, float, enum, string), min/max for numeric types. Correct.

### Module: GraphCanvas
- D3 force-directed graph with zoom/pan. Correct.
- Event nodes (r=22) and variable nodes (r=16). Correct.
- Click selects event (opens EventDetailPanel). Correct.
- Drag saves position as fixed. Correct.
- Node colors reflect selection and analysis severity. Correct.
- "New Event" button adds untitled event. Correct.

### Module: EventDetailPanel
- Opens as absolute overlay on right side of canvas. Correct.
- Editable event name with blur-triggered analysis. Correct.
- Condition rows: variable dropdown + operator + value (type-aware numeric input). Correct.
- Effect rows: variable dropdown + operation + value (hidden for toggle). Correct.
- Follow-up events: chips with unknown-ID warning, dropdown to link, removal. Correct.
- Delete event button removes event and cascades. Correct.

### Module: AnalysisPanel
- Fixed bottom overlay, hidden when no results. Correct.
- Sorted by severity (errors first). Correct.
- "Jump to" button sets selectedEventId for events with issues. Correct.
- Close button clears analysis results. Correct.

## Build/Verification Status

**PASS** — `npm run build` succeeded with zero TypeScript errors and zero Vite errors.

```
✓ 638 modules transformed.
../dist/assets/index-C_lZxiFc.css   21.98 kB │ gzip:  5.34 kB
../dist/assets/index-BWAiD65q.js   299.31 kB │ gzip: 94.76 kB
✓ built in 787ms
```

## Issues Found

1. **Issue: dotenv .env file lookup path mismatch when server is started via `cd server && node index.js`** — `require('dotenv').config()` in `server/index.js` with no explicit path resolves relative to the process cwd. When started via `npm run dev:server` (`cd server && node index.js`), the cwd is `demo/server/`, so the `.env` file must be at `demo/server/.env`, but `.env.example` is placed at `demo/.env`. This means `dotenv` silently finds no `.env` file and both keys remain undefined, causing the server to return 400 on all AI generation requests in dev mode. — File: `demo/server/index.js` — Severity: non-blocking (the server still starts and all non-AI features work; AI features fail gracefully with a 400 message) — Fix: Either move `.env.example` to `demo/server/` and document that `.env` should be created there, or change `server/index.js` to use `require('dotenv').config({ path: path.join(__dirname, '..', '.env') })`.

2. **Issue: APIKeyConfig UI collects an API key from the user but it is never forwarded to the server proxy** — `llmService.ts` sends only `selectedEvent`, `variables`, and `count` in the POST body; it never reads the stored key from localStorage or sends any `Authorization` header. The server reads its own env vars exclusively. The UI therefore misleads users: entering an API key in the browser has no functional effect on which LLM is used or whether the call succeeds. The stored `provider` value affects only the UI label, not the server behavior. — Files: `demo/client/src/services/llmService.ts`, `demo/client/src/components/AIExpansionPanel/APIKeyConfig.tsx`, `demo/server/routes/llm.js` — Severity: non-blocking (AI generation still works as long as the server has env vars set; the feature degrades gracefully with a clear error message when keys are missing) — Fix: Either (a) remove the APIKeyConfig UI entirely and document that keys must be set server-side in `.env`, or (b) have `llmService.ts` read the stored key and send it in an `X-API-Key` / `X-Provider` header, and update the server route to prefer those headers over env vars.
