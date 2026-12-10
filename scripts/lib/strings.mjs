/* The plain string literals ('…' and "…") of a JavaScript source, with the line each one starts on.
   A small reader, not a parser: it steps over comments, template literals (and the code inside their ${ }) and
   regular expressions, which is enough to tell a quote that opens a string from one that does not.
   check-packages uses it to find a ${…} that was typed inside quotes instead of backticks. */

/* After one of these words a "/" starts a regular expression, not a division. */
const BEFORE_REGEX = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
const WORD = /[\w$\u0080-￿]+/y;

/** plainStrings(src) → [{ raw, line }]: `raw` is the text between the quotes exactly as typed (escapes untouched). */
export const plainStrings = (src) => {
  const out = [];
  const n = src.length;
  let i = 0, line = 1;
  let canRegex = true;          // would a "/" here start a regular expression?
  let depth = 0;                // { } open in the code being read
  const outer = [];             // for each template expression being read: the depth of the code around its template

  /* Reads template text from i. True when it stopped after a ${ (code follows), false after the closing backtick. */
  const template = () => {
    while (i < n) {
      const c = src[i];
      if (c === '\\') { if (src[i + 1] === '\n') line++; i += 2; continue; }
      if (c === '`') { i++; return false; }
      if (c === '$' && src[i + 1] === '{') { i += 2; return true; }
      if (c === '\n') line++;
      i++;
    }
    return false;
  };

  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2), end = e < 0 ? n : e + 2;
      for (let k = i; k < end; k++) if (src[k] === '\n') line++;
      i = end; continue;
    }
    if (c === '"' || c === "'") {
      const start = i + 1, at = line;
      i++;
      while (i < n && src[i] !== c && src[i] !== '\n') {
        if (src[i] === '\\') { i++; if (src[i] === '\r' && src[i + 1] === '\n') i++; if (src[i] === '\n') line++; }
        i++;
      }
      out.push({ raw: src.slice(start, i), line: at });
      if (src[i] === c) i++;
      canRegex = false; continue;
    }
    if (c === '`') {
      i++;
      if (template()) { outer.push(depth); depth = 0; canRegex = true; } else canRegex = false;
      continue;
    }
    if (c === '{') { depth++; i++; canRegex = true; continue; }
    if (c === '}') {
      i++;
      if (depth === 0 && outer.length) {            // the end of a ${ }: back to the template's text
        if (template()) canRegex = true; else { depth = outer.pop(); canRegex = false; }
        continue;
      }
      depth--; canRegex = true; continue;
    }
    if (c === '/') {
      if (canRegex) {
        let k = i + 1, inClass = false, closed = false;
        while (k < n && src[k] !== '\n') {
          const d = src[k];
          if (d === '\\') { k += 2; continue; }
          if (d === '[') inClass = true; else if (d === ']') inClass = false;
          else if (d === '/' && !inClass) { closed = true; break; }
          k++;
        }
        if (closed) { k++; while (k < n && /[a-z]/i.test(src[k])) k++; i = k; canRegex = false; continue; }
      }
      i++; canRegex = true; continue;                // a division
    }
    WORD.lastIndex = i;
    const w = WORD.exec(src);
    if (w) { i = WORD.lastIndex; canRegex = BEFORE_REGEX.has(w[0]); continue; }
    canRegex = c !== ')' && c !== ']';
    i++;
  }
  return out;
};

/** The plain strings of `src` that hold a ${…} which is not written as \${ (the way to say "this text is meant"). */
export const strayTemplateStrings = (src) => plainStrings(src).filter((s) => /(?:^|[^\\])\$\{/.test(s.raw));
