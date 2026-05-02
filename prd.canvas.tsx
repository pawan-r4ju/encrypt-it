import React, { useState } from "react";

const SECTIONS = [
  "Overview",
  "Goals",
  "Tech Stack",
  "Features",
  "Data Model",
  "Architecture",
  "Encoding/Decoding",
  "Discussion",
  "Milestones",
];

const content: Record<string, React.ReactNode> = {
  Overview: (
    <div>
      <h2 className="text-2xl font-bold mb-3 text-indigo-400">Project Overview</h2>
      <p className="text-gray-300 leading-relaxed mb-4">
        A <span className="text-white font-semibold">LeetCode Clone</span> built entirely with{" "}
        <span className="text-indigo-300 font-semibold">React (frontend only)</span> — no backend
        framework, no database — featuring the{" "}
        <span className="text-indigo-300 font-semibold">NeetCode 75</span> curated problem set
        stored in a static JSON file. The app includes a per-problem{" "}
        <span className="text-indigo-300 font-semibold">anonymous discussion chat</span> and a
        fun <span className="text-indigo-300 font-semibold">secret-word message decoder</span>{" "}
        Easter egg in the sidebar.
      </p>
      <div className="grid grid-cols-3 gap-4 mt-6">
        {[
          { label: "Questions", value: "75", color: "indigo" },
          { label: "Frontend Only", value: "React", color: "cyan" },
          { label: "Login Required", value: "None", color: "green" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className={`rounded-xl border border-${color}-500/30 bg-${color}-900/20 p-4 text-center`}
          >
            <p className={`text-3xl font-bold text-${color}-400`}>{value}</p>
            <p className="text-gray-400 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>
    </div>
  ),

  Goals: (
    <div>
      <h2 className="text-2xl font-bold mb-3 text-indigo-400">Product Goals</h2>
      <div className="space-y-3">
        {[
          {
            title: "Accessible Practice Platform",
            desc: "Allow anyone to browse, read, and practice the NeetCode 75 problems without creating an account.",
            icon: "🎯",
          },
          {
            title: "Peer Discussion Without Friction",
            desc: "Let users post anonymous messages on each problem page. Messages are stored in localStorage — no server needed.",
            icon: "💬",
          },
          {
            title: "Secret Decoder Widget",
            desc: "A small encoded-message panel hidden in the UI. Only reveals content when the user types the correct passphrase.",
            icon: "🔐",
          },
          {
            title: "Zero Backend Complexity",
            desc: "Ship as a static site (Vite + React). Deploy to GitHub Pages, Vercel, or Netlify for free.",
            icon: "🚀",
          },
          {
            title: "Clean, Distraction-Free UX",
            desc: "Minimal dark-mode UI similar to LeetCode but lighter and faster.",
            icon: "✨",
          },
        ].map(({ title, desc, icon }) => (
          <div key={title} className="flex gap-4 bg-gray-800/60 rounded-xl p-4 border border-gray-700">
            <span className="text-2xl">{icon}</span>
            <div>
              <p className="font-semibold text-white">{title}</p>
              <p className="text-gray-400 text-sm mt-1">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  ),

  "Tech Stack": (
    <div>
      <h2 className="text-2xl font-bold mb-3 text-indigo-400">Technology Stack</h2>
      <div className="grid grid-cols-2 gap-4">
        {[
          {
            layer: "UI Framework",
            tech: "React 18 + Vite",
            note: "Fast HMR dev server, static build output",
            color: "cyan",
          },
          {
            layer: "Routing",
            tech: "React Router v6",
            note: "Client-side routing for problem pages",
            color: "indigo",
          },
          {
            layer: "Styling",
            tech: "Tailwind CSS",
            note: "Utility-first, dark mode out of the box",
            color: "purple",
          },
          {
            layer: "State Management",
            tech: "React Context + useState",
            note: "Lightweight — no Redux needed",
            color: "pink",
          },
          {
            layer: "Persistence",
            tech: "localStorage",
            note: "Discussion messages & solved status saved locally",
            color: "orange",
          },
          {
            layer: "Problem Data",
            tech: "questions.json",
            note: "Static JSON bundled with the app (NeetCode 75)",
            color: "green",
          },
          {
            layer: "Encoding",
            tech: "Custom XOR / Base64",
            note: "Tiny encode/decode utility — no deps",
            color: "yellow",
          },
          {
            layer: "Deployment",
            tech: "Vercel / GitHub Pages",
            note: "No server required — pure static",
            color: "blue",
          },
        ].map(({ layer, tech, note, color }) => (
          <div
            key={layer}
            className={`rounded-xl border border-${color}-500/30 bg-gray-800/50 p-4`}
          >
            <p className={`text-xs font-semibold uppercase tracking-widest text-${color}-400 mb-1`}>
              {layer}
            </p>
            <p className="text-white font-bold">{tech}</p>
            <p className="text-gray-400 text-xs mt-1">{note}</p>
          </div>
        ))}
      </div>
    </div>
  ),

  Features: (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-indigo-400">Feature List</h2>
      <div className="space-y-6">
        {[
          {
            group: "Problem Browser",
            color: "indigo",
            items: [
              "Home page lists all 75 problems in a table with title, difficulty badge, topic tag, and solved checkbox",
              "Filter by difficulty (Easy / Medium / Hard) and topic (Array, DP, Graph, etc.)",
              "Search bar filters problems by title in real-time",
              "Solved/unsolved toggle state saved in localStorage",
            ],
          },
          {
            group: "Problem Detail Page",
            color: "cyan",
            items: [
              "Problem title, difficulty badge, and topic tags",
              "Full problem statement rendered from JSON (markdown-lite support)",
              "Examples section with input/output/explanation",
              "Constraints list",
              "Hints section (collapsible)",
              "Link to NeetCode YouTube solution video",
              "Mark as solved button",
            ],
          },
          {
            group: "Discussion Section",
            color: "purple",
            items: [
              "Anonymous chat panel below the problem",
              "User picks a display name (stored in localStorage) — no sign-up",
              "Messages stored per-problem in localStorage keyed by problem ID",
              "Timestamps shown relative (e.g. '2 min ago')",
              "Basic profanity filter on submission",
              "Max 500 chars per message",
            ],
          },
          {
            group: "Secret Decoder Widget",
            color: "yellow",
            items: [
              "Small collapsible panel in the sidebar labeled 'Secret Message'",
              "Shows a box of garbled/encoded text",
              "Text input: 'Enter passphrase to decode'",
              "On correct passphrase → decoded message is revealed with animation",
              "Wrong passphrase → friendly error, input clears",
              "Each problem can optionally have a unique encoded hint",
            ],
          },
        ].map(({ group, color, items }) => (
          <div key={group} className={`rounded-xl border border-${color}-500/30 bg-gray-800/40 p-4`}>
            <p className={`font-bold text-${color}-400 mb-2`}>{group}</p>
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-gray-300">
                  <span className={`text-${color}-400 mt-0.5`}>▸</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  ),

  "Data Model": (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-indigo-400">Data Model</h2>
      <p className="text-gray-400 mb-4 text-sm">All data lives in <code className="text-indigo-300">questions.json</code> and <code className="text-indigo-300">localStorage</code>.</p>

      <div className="space-y-4">
        <div className="rounded-xl border border-indigo-500/30 bg-gray-900 p-4">
          <p className="text-indigo-400 font-bold mb-2">questions.json — Problem Schema</p>
          <pre className="text-xs text-green-300 overflow-x-auto">{`{
  "id": "two-sum",
  "number": 1,
  "title": "Two Sum",
  "difficulty": "Easy",
  "topics": ["Array", "Hash Map"],
  "description": "Given an array of integers...",
  "examples": [
    { "input": "nums = [2,7,11,15], target = 9",
      "output": "[0,1]",
      "explanation": "nums[0] + nums[1] == 9" }
  ],
  "constraints": ["2 <= nums.length <= 10^4"],
  "hints": ["Use a hash map to store complements."],
  "videoUrl": "https://youtube.com/...",
  "encodedHint": "U2VjcmV0SGludA==",   // base64 encoded
  "passphraseHash": "abc123"             // hashed passphrase
}`}</pre>
        </div>

        <div className="rounded-xl border border-purple-500/30 bg-gray-900 p-4">
          <p className="text-purple-400 font-bold mb-2">localStorage Keys</p>
          <pre className="text-xs text-green-300">{`solved_problems      → Set<string>  (problem IDs)
discussion_<id>      → Message[]    (per-problem chat)
display_name         → string       (anonymous username)

Message {
  id: string
  author: string
  text: string
  timestamp: number   // unix ms
}`}</pre>
        </div>
      </div>
    </div>
  ),

  Architecture: (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-indigo-400">App Architecture</h2>
      <div className="space-y-3 text-sm">
        {[
          { path: "src/", desc: "Root source directory" },
          { path: "src/data/questions.json", desc: "All 75 NeetCode problems (static)" },
          { path: "src/pages/Home.tsx", desc: "Problem list table with filters & search" },
          { path: "src/pages/Problem.tsx", desc: "Problem detail + discussion + decoder" },
          { path: "src/components/ProblemTable.tsx", desc: "Sortable, filterable table component" },
          { path: "src/components/Discussion.tsx", desc: "Anonymous chat panel" },
          { path: "src/components/SecretDecoder.tsx", desc: "Encode/decode widget (passphrase gate)" },
          { path: "src/components/DifficultyBadge.tsx", desc: "Easy / Medium / Hard color badge" },
          { path: "src/hooks/useLocalStorage.ts", desc: "Generic localStorage hook" },
          { path: "src/hooks/useDiscussion.ts", desc: "Discussion CRUD with localStorage" },
          { path: "src/utils/codec.ts", desc: "encode() / decode() XOR + Base64 utilities" },
          { path: "src/context/SolvedContext.tsx", desc: "Global solved-problem state" },
          { path: "src/router.tsx", desc: "React Router config (/ and /problem/:id)" },
        ].map(({ path, desc }) => (
          <div key={path} className="flex gap-3 items-start bg-gray-800/50 rounded-lg px-3 py-2 border border-gray-700">
            <code className="text-indigo-300 text-xs w-56 shrink-0">{path}</code>
            <span className="text-gray-400">{desc}</span>
          </div>
        ))}
      </div>
    </div>
  ),

  "Encoding/Decoding": (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-indigo-400">Encoding / Decoding Feature</h2>
      <div className="space-y-4">
        <div className="bg-gray-800/60 rounded-xl border border-yellow-500/30 p-4">
          <p className="text-yellow-400 font-bold mb-2">How It Works</p>
          <ol className="space-y-2 text-sm text-gray-300 list-decimal list-inside">
            <li>Each problem in JSON has an <code className="text-yellow-300">encodedHint</code> field — a secret message encoded with XOR keyed to a passphrase, then Base64'd.</li>
            <li>The UI shows a locked panel labeled <em>"Secret Message"</em> with garbled ciphertext visible.</li>
            <li>The user types a word/phrase into a small text input.</li>
            <li>On submit, the app runs <code className="text-yellow-300">decode(encodedHint, passphrase)</code>.</li>
            <li>If the passphrase is correct → plaintext is revealed with a fade-in animation.</li>
            <li>If wrong → the input shakes and clears.</li>
          </ol>
        </div>

        <div className="bg-gray-900 rounded-xl border border-green-500/30 p-4">
          <p className="text-green-400 font-bold mb-2">codec.ts — Utility Functions</p>
          <pre className="text-xs text-green-300 overflow-x-auto">{`// XOR each char with cycled passphrase chars, then Base64
export function encode(plaintext: string, passphrase: string): string {
  const bytes = Array.from(plaintext).map((ch, i) =>
    ch.charCodeAt(0) ^ passphrase.charCodeAt(i % passphrase.length)
  );
  return btoa(String.fromCharCode(...bytes));
}

export function decode(encoded: string, passphrase: string): string | null {
  try {
    const bytes = Array.from(atob(encoded)).map((ch, i) =>
      ch.charCodeAt(0) ^ passphrase.charCodeAt(i % passphrase.length)
    );
    const result = String.fromCharCode(...bytes);
    // Validate: must be printable ASCII
    if (/^[\x20-\x7E\n\t]*$/.test(result)) return result;
    return null; // Wrong passphrase → garbled non-printable chars
  } catch {
    return null;
  }
}`}</pre>
        </div>

        <div className="bg-gray-800/60 rounded-xl border border-indigo-500/30 p-4">
          <p className="text-indigo-400 font-bold mb-2">UI Component — SecretDecoder</p>
          <ul className="space-y-1 text-sm text-gray-300">
            <li>▸ Collapsible panel in the right sidebar of the Problem page</li>
            <li>▸ Locked icon (🔒) turns to unlocked (🔓) on success</li>
            <li>▸ Encoded blob visible by default (user sees it's garbled)</li>
            <li>▸ Single text input: placeholder "Enter passphrase…"</li>
            <li>▸ Submit on Enter key or button click</li>
            <li>▸ Decoded message shown in a highlighted box on success</li>
            <li>▸ State resets if user navigates away</li>
          </ul>
        </div>
      </div>
    </div>
  ),

  Discussion: (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-indigo-400">Discussion Section</h2>
      <div className="space-y-4">
        <div className="bg-gray-800/60 rounded-xl border border-purple-500/30 p-4">
          <p className="text-purple-400 font-bold mb-2">User Flow</p>
          <ol className="space-y-2 text-sm text-gray-300 list-decimal list-inside">
            <li>User visits any problem page — discussion is visible immediately.</li>
            <li>On first comment, prompted to pick a display name (saved to localStorage permanently).</li>
            <li>Type a message (max 500 chars) and hit Enter or "Post".</li>
            <li>Message appears instantly at the top of the thread (newest first).</li>
            <li>Messages persist in localStorage keyed by <code className="text-purple-300">discussion_{"<problem-id>"}</code>.</li>
            <li>Messages are device-local — no sync between users (by design, no backend).</li>
          </ol>
        </div>

        <div className="bg-gray-800/60 rounded-xl border border-cyan-500/30 p-4">
          <p className="text-cyan-400 font-bold mb-2">Discussion UI Specs</p>
          <ul className="space-y-1 text-sm text-gray-300">
            <li>▸ Avatar: colored circle with first letter of display name</li>
            <li>▸ Relative timestamps: "just now", "5 min ago", "2 hours ago"</li>
            <li>▸ Character counter shows remaining characters</li>
            <li>▸ Empty state: "Be the first to comment on this problem!"</li>
            <li>▸ User can delete their own messages (matched by display name in localStorage)</li>
            <li>▸ Scroll container — max 400px height, scrollable</li>
          </ul>
        </div>

        <div className="bg-yellow-900/20 rounded-xl border border-yellow-500/30 p-4">
          <p className="text-yellow-400 font-bold mb-1">⚠ Limitation Note</p>
          <p className="text-gray-400 text-sm">
            Because there is no backend, discussions are <strong className="text-white">device-local only</strong>. 
            Two users on different browsers cannot see each other's messages. This is clearly documented 
            in the UI with a tooltip: <em>"Messages are saved on your device only."</em>
          </p>
        </div>
      </div>
    </div>
  ),

  Milestones: (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-indigo-400">Development Milestones</h2>
      <div className="space-y-3">
        {[
          {
            phase: "Phase 1",
            title: "Project Setup & Data",
            duration: "Day 1",
            color: "indigo",
            tasks: [
              "Scaffold with Vite + React + TypeScript + Tailwind",
              "Create questions.json with all 75 NeetCode problems",
              "Set up React Router with / and /problem/:id routes",
              "Build SolvedContext for global solved state",
            ],
          },
          {
            phase: "Phase 2",
            title: "Problem Browser",
            duration: "Day 2",
            color: "cyan",
            tasks: [
              "Home page with sortable problem table",
              "Difficulty & topic filter bar",
              "Real-time search",
              "Solved checkbox with localStorage persistence",
            ],
          },
          {
            phase: "Phase 3",
            title: "Problem Detail Page",
            duration: "Day 3",
            color: "purple",
            tasks: [
              "Problem detail layout (title, tags, statement, examples)",
              "Collapsible hints section",
              "NeetCode video link button",
              "Mark as solved button",
            ],
          },
          {
            phase: "Phase 4",
            title: "Discussion Feature",
            duration: "Day 4",
            color: "pink",
            tasks: [
              "Anonymous display name prompt",
              "Message list with avatars and timestamps",
              "Post & delete messages",
              "Character counter and basic profanity filter",
            ],
          },
          {
            phase: "Phase 5",
            title: "Secret Decoder Widget",
            duration: "Day 5",
            color: "yellow",
            tasks: [
              "Implement codec.ts (XOR + Base64 encode/decode)",
              "Build SecretDecoder UI component",
              "Add encodedHint + passphrase to each problem in JSON",
              "Animate reveal on correct passphrase",
            ],
          },
          {
            phase: "Phase 6",
            title: "Polish & Deploy",
            duration: "Day 6",
            color: "green",
            tasks: [
              "Mobile responsive layout",
              "Dark mode polish and accessibility audit",
              "404 page for unknown problem IDs",
              "Deploy to Vercel / GitHub Pages",
            ],
          },
        ].map(({ phase, title, duration, color, tasks }) => (
          <div key={phase} className={`rounded-xl border border-${color}-500/30 bg-gray-800/40 p-4`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-${color}-900/50 text-${color}-300 border border-${color}-500/30`}>
                  {phase}
                </span>
                <p className={`font-bold text-${color}-400`}>{title}</p>
              </div>
              <span className="text-xs text-gray-500">{duration}</span>
            </div>
            <ul className="space-y-1">
              {tasks.map((t) => (
                <li key={t} className="text-sm text-gray-300 flex gap-2">
                  <span className="text-gray-600">□</span> {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  ),
};

export default function App() {
  const [active, setActive] = useState("Overview");

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans flex">
      {/* Sidebar */}
      <aside className="w-52 shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="px-4 pt-6 pb-4 border-b border-gray-800">
          <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">Product</p>
          <h1 className="text-lg font-bold text-white leading-tight">LeetCode Clone</h1>
          <p className="text-xs text-indigo-400 mt-0.5">PRD v1.0</p>
        </div>
        <nav className="flex flex-col gap-0.5 p-2 flex-1">
          {SECTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setActive(s)}
              className={`text-left px-3 py-2 rounded-lg text-sm transition-all ${
                active === s
                  ? "bg-indigo-600 text-white font-semibold"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              {s}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <p className="text-xs text-gray-600">NeetCode 75 · React Only</p>
          <p className="text-xs text-gray-600">No login · localStorage</p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-8 max-w-4xl">
        {content[active]}
      </main>
    </div>
  );
}
