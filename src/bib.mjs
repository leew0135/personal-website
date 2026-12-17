// Minimal BibTeX reader for publications.bib (no dependencies).

function readBraced(s, i) {
  // s[i] is '{' or '"'; returns [value, nextIndex]
  const open = s[i];
  const close = open === '{' ? '}' : '"';
  let depth = 0, j = i, out = '';
  for (; j < s.length; j++) {
    const c = s[j];
    if (open === '{') {
      if (c === '{') { depth++; if (depth === 1) continue; }
      else if (c === '}') { depth--; if (depth === 0) return [out, j + 1]; }
    } else if (c === close && j > i) {
      return [out, j + 1];
    } else if (j === i) continue;
    out += c;
  }
  return [out, j];
}

export function cleanLatex(t) {
  return String(t)
    .replace(/\$\\alpha\$/g, 'α').replace(/\$\\beta\$/g, 'β')
    .replace(/\\&/g, '&').replace(/\\%/g, '%')
    .replace(/---/g, '—').replace(/--/g, '–')
    .replace(/\\'\{?e\}?/g, 'é').replace(/\\"\{?u\}?/g, 'ü').replace(/\\"\{?o\}?/g, 'ö')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseBib(text) {
  const entries = [];
  const re = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
  let m;
  while ((m = re.exec(text))) {
    const type = m[1].toLowerCase();
    const key = m[2];
    let i = re.lastIndex;
    const fields = {};
    while (i < text.length) {
      while (/[\s,]/.test(text[i])) i++;
      if (text[i] === '}') { i++; break; }
      const fm = /^([A-Za-z_-]+)\s*=\s*/.exec(text.slice(i));
      if (!fm) break;
      const name = fm[1].toLowerCase();
      i += fm[0].length;
      let val;
      if (text[i] === '{' || text[i] === '"') [val, i] = readBraced(text, i);
      else { const vm = /^[^,}\s]+/.exec(text.slice(i)); val = vm ? vm[0] : ''; i += val.length; }
      fields[name] = val;
    }
    re.lastIndex = i;
    entries.push({ type, key, ...fields });
  }
  return entries;
}

export function formatAuthors(authorField) {
  return authorField.split(/\s+and\s+/).map((a) => {
    a = cleanLatex(a);
    if (a.includes(',')) {
      const [last, first] = a.split(',').map((x) => x.trim());
      return `${first} ${last}`.trim();
    }
    return a;
  });
}
