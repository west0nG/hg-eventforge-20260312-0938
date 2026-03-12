# EventForge

> Built by Hackathon Agents

## What is this?

**EventForge** is a web app that helps indie game developers building simulation and strategy games manage growing event libraries without combinatorial breakdown, by providing a visual graph editor w

## Solution

**Author 10x more events without losing causal coherence.** EventForge makes world-state variables explicit and visible, catches consistency errors before they ship, and lets developers expand their event library with AI-generated variations that are schema-validated against their existing simulation state — eliminating the parallel spreadsheets and retroactive audits that currently cap event library scale.

---

## Tech Stack

- **Framework**: React 18 + Vite 5 (client) + Express 4 (server — LLM proxy only)
- **Key Dependencies**:
  - `react@^18.3` — UI component rendering and state management
  - `react-dom@^18.3` — DOM mounting
  - `d3@^7.9` — Force-directed graph layout, SVG manipulation, zoom/pan behavior
  - `zustand@^4.5` — Lightweight global state store; avoids prop-drilling across the 5-module layout
  - `tailwindcss@^3.4` — Utility CSS for rapid layout; no build-time CSS-in-JS overhead
  - `vite@^5.3` — Dev server with HMR; proxy config routes `/api/*` to Express in dev
  - `typescript@^5.5` — Type safety across all modules; D3 + React integration benefits heavily from typed node/link definitions
  - `express@^4.19` — Minimal HTTP server; single use: proxy LLM API calls with server-side API key
  - `cors@^2.8` — Enable cross-origin requests in Express dev mode
  - `dotenv@^16.4` — Load `.env` variables into Express process
  - `openai@^4.57` — OpenAI Node SDK for GPT-4o calls (server-side proxy)
  - `@anthropic-ai/sdk@^0.27` — Anthropic Node SDK for Claude calls (server-side proxy)
  - `uuid@^10.0` — Generate stable event/variable IDs
  - `@types/d3@^7.4` — D3 TypeScript definitions
  - `@types/react@^18.3` — React TypeScript definitions
- **AI/API Strategy**: LLM calls are proxied through Express. The client sends `POST /api/llm/generate-variations` with the event schema and selected event. Express reads `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` from environment and calls the real API. Provider is auto-detected from which key is present (Anthropic takes precedence if both are set). Response is parsed, validated against the variable schema, and returned as structured `Event[]`.
- **Build/Verify Command**: `npm run build` — runs `vite build` for the client bundle; verify with `npm start` (Express serves static `dist/` on port 3000).

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
demo/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Toolbar.tsx                 # Top toolbar: New/Load/Save/Export/Analyze buttons + badge
│   │   │   ├── SchemaEditor/
│   │   │   │   ├── SchemaEditor.tsx        # Left sidebar: variable list + add/delete controls
│   │   │   │   └── VariableForm.tsx        # Inline form: name, type, defaultValue, min/max fields
│   │   │   ├── GraphCanvas/
│   │   │   │   ├── GraphCanvas.tsx         # Outer React wrapper; mounts D3 simulation into SVG ref
│   │   │   │   ├── useD3Graph.ts           # D3 force simulation hook; owns SVG DOM via useRef
│   │   │   │   └── graphHelpers.ts         # Node/link data adapters from store → D3 format
│   │   │   ├── EventDetailPanel/
│   │   │   │   ├── EventDetailPanel.tsx    # Slide-in overlay; renders selected event fields
│   │   │   │   ├── ConditionRow.tsx        # One trigger condition row: variable dropdown + operator + value
│   │   │   │   └── EffectRow.tsx           # One effect row: variable dropdown + operation + value
│   │   │   ├── AnalysisPanel/
│   │   │   │   └── AnalysisPanel.tsx       # Bottom drawer: list of AnalysisResult items with severity icons
│   │   │   └── AIExpansionPanel/
│   │   │       ├── AIExpansionPanel.tsx    # Right panel: generate button + candidate event cards
│   │   │       ├── ProposedEventCard.tsx   # One candidate card: structured fields + Accept/Dismiss
│   │   │       └── APIKeyConfig.tsx        # "Configure API key" empty state form (stores key in localStorage)
│   │   ├── store/
│   │   │   └── projectStore.ts             # Zustand store: variables, events, selectedEventId, analysisResults
│   │   ├── services/
│   │   │   ├── analyzer.ts                 # Pure functions: runFullAnalysis(), runEventAnalysis()
│   │   │   ├── llmService.ts               # fetch() wrapper for POST /api/llm/generate-variations
│   │   │   └── persistence.ts              # localStorage save/load, JSON export/import, schema validation
│   │   ├── types/
│   │   │   └── index.ts                    # All shared TypeScript types: Variable, Event, AnalysisResult, etc.
│   │   ├── utils/
│   │   │   └── ids.ts                      # Stable ID generation (uuid v4 wrapper)
│   │   ├── App.tsx                         # Root layout: three-panel split (SchemaEditor | GraphCanvas | right panels)
│   │   ├── main.tsx                        # React DOM root mount
│   │   └── index.css                       # Tailwind base + global canvas styles
│   ├── index.html                          # Vite HTML entrypoint
│   └── vite.config.ts                      # Vite config: proxy /api → localhost:3001 in dev
├── server/
│   ├── index.js                            # Express app: static serve + route mount
│   └── routes/
│       └── llm.js                          # POST /api/llm/generate-variations handler
├── package.json                            # Root package; workspaces: [client, server] (or flat with scripts)
├── .env.example                            # OPENAI_API_KEY, ANTHROPIC_API_KEY placeholders
└── README.md                               # Setup and run instructions
```

---

*This project was built autonomously by Hackathon Agents — an AI system that discovers problems, designs products, and builds demos without human intervention.*
