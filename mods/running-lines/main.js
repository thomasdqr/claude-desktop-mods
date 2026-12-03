// Running Lines: makes a transcript line whose work is still running easy to see.
//
// Claude's Code tab sums up a turn's tool calls in one grey line, such as
// "Edited notes.md, ran 2 commands, 1 still running", with a faint shimmer while work runs.
// The page comes from claude.ai, not the app, so its class names aren't stable: this mod
// finds the line by its text instead. It looks only at clickable rows (the summary line
// opens the list of calls), never at message prose, and only at short ones.
function activate(api) {
  const RUNNING = /\bstill running\b/i;
  const ROWS = "button, summary, [role='button']";
  const color = api.settings.look === "strong" ? "CanvasText" : "#D97757";

  api.css(`
    [data-rl-text], [data-rl-text] * {
      color: ${color} !important;
      -webkit-text-fill-color: ${color} !important;
      font-weight: 600 !important;
      opacity: 1 !important;
    }
    @keyframes rl-sweep { from { background-position: 100% 0; } to { background-position: -100% 0; } }
    @media (prefers-reduced-motion: no-preference) {
      [data-rl-text] {
        background: linear-gradient(90deg, ${color} 40%, color-mix(in srgb, ${color} 35%, Canvas) 50%, ${color} 60%)
          0 0 / 300% 100% !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        animation: rl-sweep 1.8s linear infinite !important;
      }
      [data-rl-text] * { -webkit-text-fill-color: inherit !important; background: none !important; }
    }
    @keyframes rl-ping { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, ${color} 55%, transparent); }
                         100% { box-shadow: 0 0 0 6px transparent; } }
    ${api.settings.dot ? `
    [data-rl-row]::before {
      content: ""; display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 50%;
      margin-right: 7px; vertical-align: middle; background: ${color};
    }
    @media (prefers-reduced-motion: no-preference) {
      [data-rl-row]::before { animation: rl-ping 1.4s ease-out infinite; }
    }` : ""}
  `);

  // The deepest element inside the row whose own text holds the running phrase, so the
  // restyle replaces Claude's shimmer where Claude draws it.
  const textElement = (row) => {
    let best = row;
    for (const el of row.querySelectorAll("*")) {
      if (RUNNING.test(el.textContent)) best = el;
    }
    return best;
  };

  const clear = () => {
    for (const el of document.querySelectorAll("[data-rl-row]")) el.removeAttribute("data-rl-row");
    for (const el of document.querySelectorAll("[data-rl-text]")) el.removeAttribute("data-rl-text");
  };

  api.watch(() => {
    const rows = new Set();
    const texts = new Set();
    for (const row of document.querySelectorAll(ROWS)) {
      const text = row.textContent;
      if (text.length > 300 || !RUNNING.test(text)) continue;
      // Leave the sidebar and the composer alone.
      if (row.closest("nav, aside, [data-group-section], [contenteditable='true']")) continue;
      rows.add(row);
      texts.add(textElement(row));
    }
    for (const el of document.querySelectorAll("[data-rl-row]")) if (!rows.has(el)) el.removeAttribute("data-rl-row");
    for (const el of document.querySelectorAll("[data-rl-text]")) if (!texts.has(el)) el.removeAttribute("data-rl-text");
    for (const el of rows) if (!el.hasAttribute("data-rl-row")) el.setAttribute("data-rl-row", "");
    for (const el of texts) if (!el.hasAttribute("data-rl-text")) el.setAttribute("data-rl-text", "");
  });
  api.onCleanup(clear);
}
