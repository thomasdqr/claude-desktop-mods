// Running Lines: makes a transcript line whose work is still running easy to see.
//
// Claude's Code tab sums up a turn's tool calls in one grey line, such as
// "Edited notes.md, ran 2 commands, 1 still running", with a faint shimmer while work runs.
// The page comes from claude.ai, not the app, so its class names aren't stable: this mod
// finds the running phrase by its text instead, outside message prose, code, the sidebar
// and the message box.
function activate(api) {
  const RUNNING = /\bstill running\b/i;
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
    [data-rl-text]::before {
      content: ""; display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 50%;
      margin-right: 7px; vertical-align: middle; background: ${color};
    }
    @media (prefers-reduced-motion: no-preference) {
      [data-rl-text]::before { animation: rl-ping 1.4s ease-out infinite; }
    }` : ""}
  `);

  // Text nodes holding the phrase, found natively (cheap even in a long transcript).
  const FIND = "//text()[contains(translate(., 'STILRUNG', 'stilrung'), 'still running')]";
  // Message prose, code, the sidebar and the message box can say "still running" too.
  const SKIP = "p, li, pre, code, blockquote, h1, h2, h3, h4, h5, h6, td, th, nav, aside, " +
    "[data-group-section], [contenteditable], textarea, input";

  const clear = () => {
    for (const el of document.querySelectorAll("[data-rl-text]")) el.removeAttribute("data-rl-text");
  };

  api.watch(() => {
    const texts = new Set();
    const found = document.evaluate(FIND, document.body, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
    for (let i = 0; i < found.snapshotLength; i++) {
      const text = found.snapshotItem(i).parentElement;
      if (!text || text.closest(SKIP) || !RUNNING.test(text.textContent)) continue;
      if (text.textContent.length > 200) continue;
      texts.add(text);
    }
    for (const el of document.querySelectorAll("[data-rl-text]")) if (!texts.has(el)) el.removeAttribute("data-rl-text");
    for (const el of texts) if (!el.hasAttribute("data-rl-text")) el.setAttribute("data-rl-text", "");
  });
  api.onCleanup(clear);
}
