// Bionic Reading: bolds the start of each word in Claude's finished replies.
//
// React owns the reply's text nodes and may update or remove them later, so they are never
// moved or wrapped: each one stays in place, emptied, and a sibling span shows the bolded
// copy. When React writes new text into the node, the span is rebuilt from it. Replies
// still streaming (.progressive-markdown, [data-is-streaming="true"]) are left alone until
// they settle into .standard-markdown.
function activate(api) {
  const ROOTS = ".standard-markdown";
  const STREAMING = '.progressive-markdown, [data-is-streaming="true"]';
  const SKIP =
    "pre, code, kbd, samp, b, strong, h1, h2, h3, h4, h5, h6, .katex, textarea, input, button, [contenteditable], [data-bionic]";
  const WORD = /\p{L}[\p{L}\p{M}]*/gu;
  const LETTER = /\p{L}/u;
  const intensity = api.settings.intensity;

  // The original text of each node emptied, and the span standing in for it.
  const copies = new Map();

  const boldSize = (length) => {
    if (intensity === "light") return Math.max(1, Math.round(length * 0.3));
    if (intensity === "strong") return Math.max(1, Math.min(length - 1, Math.ceil(length * 0.7)));
    return length <= 3 ? 1 : Math.ceil(length / 2);
  };

  const fill = (span, text) => {
    span.replaceChildren();
    let last = 0;
    for (const match of text.matchAll(WORD)) {
      const letters = [...match[0]];
      const size = boldSize(letters.length);
      if (match.index > last) span.append(text.slice(last, match.index));
      const bold = document.createElement("b");
      bold.textContent = letters.slice(0, size).join("");
      span.append(bold, letters.slice(size).join(""));
      last = match.index + match[0].length;
    }
    if (last < text.length) span.append(text.slice(last));
  };

  const place = (node, copy) => {
    if (copy.span.previousSibling !== node) node.parentNode.insertBefore(copy.span, node.nextSibling);
  };

  const convert = (node) => {
    const copy = copies.get(node);
    if (copy) {
      if (node.nodeValue !== "") {
        // React wrote new text into the node.
        copy.text = node.nodeValue;
        fill(copy.span, copy.text);
        node.nodeValue = "";
      }
      place(node, copy);
      return;
    }
    const text = node.nodeValue;
    const parent = node.parentElement;
    if (!text || !LETTER.test(text) || !parent || parent.closest(SKIP) || parent.closest(STREAMING)) return;
    const span = document.createElement("span");
    span.dataset.bionic = "";
    fill(span, text);
    copies.set(node, { text, span });
    node.nodeValue = "";
    place(node, copies.get(node));
  };

  const convertRoot = (root) => {
    if (root.closest(STREAMING)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(convert);
  };

  const prune = () => {
    for (const [node, copy] of copies) {
      if (!node.isConnected) {
        copy.span.remove();
        copies.delete(node);
      }
    }
  };

  const rootsAround = (node, roots) => {
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!element || element.closest("[data-bionic]")) return;
    const root = element.closest(ROOTS);
    if (root) roots.add(root);
    element.querySelectorAll(ROOTS).forEach((inner) => roots.add(inner));
  };

  let frame = null;
  let pendingRoots = new Set();
  let needsPrune = false;

  const collect = (records) => {
    for (const record of records) {
      rootsAround(record.target, pendingRoots);
      record.addedNodes.forEach((node) => rootsAround(node, pendingRoots));
      if (record.removedNodes.length > 0) needsPrune = true;
    }
  };

  const observer = new MutationObserver((records) => {
    collect(records);
    if (pendingRoots.size === 0 && !needsPrune) return;
    frame ??= requestAnimationFrame(run);
  });

  function run() {
    frame = null;
    // Take in what the page changed since the last callback, before this pass changes anything.
    collect(observer.takeRecords());
    const roots = pendingRoots;
    pendingRoots = new Set();
    if (needsPrune) prune();
    needsPrune = false;
    roots.forEach(convertRoot);
    // Drop the mutations this pass made, so it doesn't wake itself up.
    observer.takeRecords();
  }

  api.css("[data-bionic] b { font-weight: 700; }");
  document.querySelectorAll(ROOTS).forEach(convertRoot);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class", "data-is-streaming"],
  });

  api.onCleanup(() => {
    observer.disconnect();
    if (frame !== null) cancelAnimationFrame(frame);
    for (const [node, copy] of copies) {
      if (node.nodeValue === "") node.nodeValue = copy.text;
      copy.span.remove();
    }
    copies.clear();
  });
}
