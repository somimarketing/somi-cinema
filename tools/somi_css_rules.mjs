// Reads a flat stylesheet into rules: { media, selector, decls: [[prop, value]] }.
// Enough for web/app.css (plain rules, @media blocks, @keyframes); not a general CSS parser.
// Used by tools/somi_light_css.mjs.

export function parseRules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  let i = 0;
  const stack = [];   // enclosing at-rules
  while (i < css.length) {
    const open = css.indexOf("{", i);
    const close = css.indexOf("}", i);
    if (close !== -1 && (open === -1 || close < open)) {   // end of an at-rule block
      stack.pop();
      i = close + 1;
      continue;
    }
    if (open === -1) break;
    const head = css.slice(i, open).trim();
    if (head.startsWith("@media") || head.startsWith("@supports") || head.startsWith("@keyframes")) {
      stack.push(head);
      i = open + 1;
      continue;
    }
    // a plain rule: its body has no nested braces
    const end = css.indexOf("}", open);
    const body = css.slice(open + 1, end);
    const decls = [];
    let depth = 0, start = 0;
    for (let k = 0; k <= body.length; k++) {
      const ch = body[k];
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if ((ch === ";" && depth === 0) || k === body.length) {
        const d = body.slice(start, k).trim();
        start = k + 1;
        const c = d.indexOf(":");
        if (c > 0) decls.push([d.slice(0, c).trim(), d.slice(c + 1).trim()]);
      }
    }
    out.push({ at: [...stack], selector: head.replace(/\s+/g, " "), decls });
    i = end + 1;
  }
  return out;
}

export const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
