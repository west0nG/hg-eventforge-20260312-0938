# Pitch Script: EventForge

## Hook

Civilization VII shipped with 1,262 hand-authored narrative events at launch. And the developers admitted they had to build entirely new internal tools — just to find out whether players were even *seeing* most of them. That's a AAA studio with a hundred-person team. Now imagine being a two-person indie dev trying to do the same thing.

> Speaker note: [Open with the Civ VII number visible on screen or spoken with weight. Pause two full beats after "seeing most of them." Then drop your voice: "That's a AAA studio." Let the contrast land.]

Source: Civilization VII Emergent Narrative Dev Diary — civilization.2k.com/civ-vii/game-guide/dev-diary/emergent-narrative/

---

## Problem

Meet Priya. She's a solo developer, eighteen months into building a colony simulation game. She started with 40 events. Now she has 200. And she's managing them in a spreadsheet. When she added a new `religious_fervor` variable last month, she spent three days hunting through every event script to find everywhere it should trigger or be affected. She missed six. The bug shipped. Players found it in week two.

This is not a niche problem. Choice of Games developers openly describe 130,000-word games becoming "heaping messes" tracked in parallel spreadsheets. The MS Paint Adventures team abandoned a project outright when event combinations became unmanageable. Once you cross roughly 100 events, the complexity stops being a craft problem and becomes a *systems* problem — and right now, no tool addresses it.

> Speaker note: [Speak Priya's name like she's real — because she is, under a different name, in dozens of Discord servers right now. Slow down on "three days." That's the gut punch.]

---

## Solution

EventForge is a visual event authoring environment built specifically for this. You define your world-state variables once — `faction_stability`, `player_gold`, `religious_fervor` — as typed, bounded, named objects. Every event you author lives in a D3-powered causal graph where you can see at a glance what reads what, what triggers what, and what can break.

Hit Analyze, and EventForge runs four static checks in under 200 milliseconds: undefined variable references, dead variables, circular follow-up loops, and numeric bound violations. It highlights problems on the canvas in red and yellow before they ship. And when your hand-scripted library starts running dry, the AI Expansion Panel generates schema-grounded event variations — the LLM only sees your variable schema, so it can't hallucinate variables that don't exist in your simulation.

> Speaker note: [The word "schema-grounded" is the differentiator — say it clearly. This is not "ask ChatGPT for ideas." Emphasize that the AI is constrained by the developer's own world model.]

---

## Our Demo

Open EventForge in a browser — no install, no account. Add `faction_stability` in the left sidebar, set it as an integer from 0 to 100. Click "+ New Event" on the canvas. A node appears. Double-click it — the detail panel slides in with autocomplete for every variable you've defined. Wire up "Coup Attempt": trigger when faction_stability drops below 30, subtract 100 gold, set stability to 10, chain to "Faction Collapse."

Click Analyze. Any dangling reference lights up red on the graph — immediately, client-side, no server call. Now select "Coup Attempt," open the AI panel on the right, and click Generate Variations. Within seconds: three new events, all using only variables from your schema. One click to accept and it's wired into the graph.

> Speaker note: [Do this live. It takes under 60 seconds. Start with the empty canvas — the contrast of "nothing" to "connected causal graph" is the visual argument. Keep the talking minimal while your hands move.]

---

## Closing

Priya's three-day retroactive audit disappears. Adding a new variable takes seconds — define it, re-analyze, the graph tells you exactly what's wired to it and what isn't. EventForge doesn't replace the developer's creativity. It removes the bookkeeping that was eating it.

One thousand two hundred sixty-two events. For an indie dev, that used to be an impossible number. Now it's a starting point.

> Speaker note: [Echo the Civ VII number from the hook — judges will recognize the callback. Deliver the last line with a slight smile. That's the close.]
