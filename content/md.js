// Minimal front-matter + Markdown renderer for decrypted.
// Returns React elements so the article page renders real .md content.

export function parseFrontMatter(src) {
  const text = String(src).replace(/\r\n/g, '\n');
  if (!text.startsWith('---')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 3);
  if (end === -1) return { data: {}, body: text };
  const raw = text.slice(4, end);
  const body = text.slice(end + 4).replace(/^\n+/, '');
  const data = {};
  raw.split('\n').forEach(line => {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) return;
    let v = m[2].trim().replace(/^["']|["']$/g, '');
    if (v.startsWith('[') && v.endsWith(']')) {
      v = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    }
    data[m[1]] = v;
  });
  return { data, body };
}

const S = {
  h2: { margin: '52px 0 0', fontFamily: "'Instrument Serif',serif", fontWeight: 400, fontSize: 34, lineHeight: 1.12, letterSpacing: '-.02em', color: 'var(--bone)' },
  h3: { margin: '42px 0 0', fontFamily: "'Instrument Serif',serif", fontWeight: 400, fontSize: 26, lineHeight: 1.2, letterSpacing: '-.015em', color: 'var(--ink-bright)' },
  p: { margin: '18px 0 0', fontSize: 18, lineHeight: 1.65, fontWeight: 300, color: 'var(--ink)' },
  li: { fontSize: 18, lineHeight: 1.65, fontWeight: 300, color: 'var(--ink)', margin: '8px 0 0' },
  ul: { margin: '18px 0 0', paddingLeft: 22 },
  quote: { margin: '30px 0 0', padding: '4px 0 4px 24px', borderLeft: '1px solid var(--rule-bright)', fontSize: 19, lineHeight: 1.6, fontStyle: 'italic', fontWeight: 300, color: 'var(--ink-muted)' },
  codeWrap: { margin: '30px 0 0', border: '1px solid var(--cb-rule)', background: 'var(--cb-bg)' },
  codeBar: { display: 'flex', justifyContent: 'space-between', gap: 16, padding: '9px 16px', borderBottom: '1px solid var(--cb-rule)', fontFamily: "'Geist Mono',monospace", fontSize: 9, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--cb-dim)' },
  pre: { margin: 0, padding: '18px 16px', overflowX: 'auto', fontFamily: "'Geist Mono',monospace", fontSize: 14, lineHeight: 1.6, color: 'var(--cb-ink)' },
  tableWrap: { margin: '28px 0 0', borderTop: '1px solid var(--rule)', borderBottom: '1px solid var(--rule)' },
  table: { width: '100%', borderCollapse: 'collapse', fontFamily: "'Geist Mono',monospace", fontSize: 13, color: 'var(--ink)' },
  th: { textAlign: 'left', padding: '12px 14px 12px 0', fontWeight: 400, fontSize: 9, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--ink-dim)', borderBottom: '1px solid var(--rule)' },
  td: { padding: '11px 14px 11px 0', borderBottom: '1px solid var(--rule-faint)' },
  fig: { margin: '28px 0 0' },
  img: { display: 'block', maxWidth: '100%', height: 'auto', cursor: 'zoom-in', border: '1px solid var(--rule)', background: 'var(--ground-sunken)' },
  figcap: { paddingTop: 10, fontFamily: "'Geist Mono',monospace", fontSize: 9, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--ink-dim)' },
  ol: { margin: '18px 0 0', paddingLeft: 26 },
  note: { margin: '28px 0 0', padding: '18px 20px', border: '1px solid var(--rule)' },
  noteLabel: { fontFamily: "'Geist Mono',monospace", fontSize: 9, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--degraded)', paddingBottom: 10 },
  code: { fontFamily: "'Geist Mono',monospace", fontSize: 16, color: 'var(--code)', background: 'var(--code-bg)', padding: '1px 5px' },
  num: { fontFamily: "'Geist Mono',monospace", fontSize: 12, color: 'var(--ink-faint)', verticalAlign: 'super', marginRight: 14 },
  num3: { fontFamily: "'Geist Mono',monospace", fontSize: 11, color: 'var(--ink-faint)', verticalAlign: 'super', marginRight: 12 }
};

function inline(React, text, keyBase) {
  const out = [];
  const re = /(`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = keyBase + '-' + (i++);
    if (t.startsWith('`')) out.push(React.createElement('span', { key: k, style: S.code }, t.slice(1, -1)));
    else if (t.startsWith('***')) out.push(React.createElement('strong', { key: k, style: { fontWeight: 600, color: 'var(--ink-bright)' } }, React.createElement('em', null, t.slice(3, -3))));
    else if (t.startsWith('**')) out.push(React.createElement('strong', { key: k, style: { fontWeight: 600, color: 'var(--ink-bright)' } }, t.slice(2, -2)));
    else if (t.startsWith('[')) {
      const lm = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      out.push(React.createElement('a', { key: k, href: lm[2] }, lm[1]));
    } else out.push(React.createElement('em', { key: k }, t.slice(1, -1)));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// Renders markdown to React elements. Returns { el, toc }.
export function renderMarkdown(React, body) {
  const lines = String(body).replace(/\r\n/g, '\n').split('\n');
  const nodes = [];
  const toc = [];
  let h2 = 0, h3 = 0, i = 0, key = 0;

  const flushPara = buf => {
    if (!buf.length) return;
    const text = buf.join(' ').trim();
    if (text) nodes.push(React.createElement('p', { key: 'p' + key++, style: S.p }, inline(React, text, 'i' + key)));
    buf.length = 0;
  };
  const para = [];

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*```/.test(line)) {
      flushPara(para);
      const meta = line.trim().slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      i++;
      const [name, lang] = meta.split('|').map(s => (s || '').trim());
      nodes.push(React.createElement('div', { key: 'c' + key++, style: S.codeWrap }, [
        React.createElement('div', { key: 'b', style: S.codeBar }, [
          React.createElement('span', { key: 'n' }, name || 'snippet'),
          React.createElement('span', { key: 'l' }, lang || '')
        ]),
        React.createElement('pre', { key: 'p', style: S.pre }, code.join('\n'))
      ]));
      continue;
    }

    if (/^\|/.test(line) && /^\|[\s:|-]+\|$/.test(lines[i + 1] || '')) {
      flushPara(para);
      const cells = r => r.split('|').slice(1, -1).map(s => s.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++]));
      nodes.push(React.createElement('div', { key: 't' + key++, style: S.tableWrap },
        React.createElement('table', { style: S.table }, [
          React.createElement('thead', { key: 'h' },
            React.createElement('tr', null, head.map((c, n) =>
              React.createElement('th', { key: n, style: S.th }, c)))),
          React.createElement('tbody', { key: 'b' }, rows.map((r, n) =>
            React.createElement('tr', { key: n }, r.map((c, m) =>
              React.createElement('td', { key: m, style: S.td }, inline(React, c, 'tc' + n + m))))))
        ])));
      continue;
    }

    if (/^>\s?/.test(line)) {
      flushPara(para);
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      nodes.push(React.createElement('blockquote', { key: 'q' + key++, style: S.quote }, inline(React, q.join(' '), 'qi' + key)));
      continue;
    }

    if (/^!note\s/i.test(line)) {
      flushPara(para);
      const label = (line.match(/^!note\s+([^:]+):/i) || [, 'Note'])[1];
      const text = line.replace(/^!note\s+[^:]+:\s*/i, '');
      nodes.push(React.createElement('div', { key: 'n' + key++, style: S.note }, [
        React.createElement('div', { key: 'l', style: S.noteLabel }, label),
        React.createElement('p', { key: 'p', style: { margin: 0, fontSize: 17, lineHeight: 1.6, fontWeight: 300, color: 'var(--ink)' } }, inline(React, text, 'ni' + key))
      ]));
      i++;
      continue;
    }

    const im = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/);
    if (im) {
      flushPara(para);
      const alt = im[1];
      nodes.push(React.createElement('figure', { key: 'f' + key++, style: { ...S.fig, margin: '28px 0 0' } }, [
        React.createElement('img', { key: 'i', src: im[2], alt, loading: 'lazy', 'data-zoom': '1', style: S.img }),
        alt ? React.createElement('figcaption', { key: 'c', style: S.figcap }, alt) : null
      ]));
      i++;
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      flushPara(para);
      const startN = parseInt(line, 10);
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\d+\.\s+/, ''));
      nodes.push(React.createElement('ol', { key: 'o' + key++, start: startN, style: S.ol },
        items.map((t, n) => React.createElement('li', { key: n, style: S.li }, inline(React, t, 'ol' + n)))));
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      flushPara(para);
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ''));
      nodes.push(React.createElement('ul', { key: 'u' + key++, style: S.ul },
        items.map((t, n) => React.createElement('li', { key: n, style: S.li }, inline(React, t, 'li' + n)))));
      continue;
    }

    if (/^###\s+/.test(line)) {
      flushPara(para);
      h3++;
      const label = line.replace(/^###\s+/, '');
      const n = h2 + '.' + h3;
      const id = 'sec-' + n;
      toc.push({ n, label: label.replace(/`/g, ''), indent: '14px', id });
      nodes.push(React.createElement('h3', { key: 'h' + key++, id, style: S.h3 }, [
        React.createElement('span', { key: 's', style: S.num3 }, n), inline(React, label, 'h3i' + key)
      ]));
      i++;
      continue;
    }

    if (/^##\s+/.test(line)) {
      flushPara(para);
      h2++; h3 = 0;
      const label = line.replace(/^##\s+/, '');
      const n = String(h2);
      const id = 'sec-' + n;
      toc.push({ n, label: label.replace(/`/g, ''), indent: '0px', id });
      nodes.push(React.createElement('h2', { key: 'h' + key++, id, style: S.h2 }, [
        React.createElement('span', { key: 's', style: S.num }, n), inline(React, label, 'h2i' + key)
      ]));
      i++;
      continue;
    }

    if (!line.trim()) { flushPara(para); i++; continue; }
    para.push(line);
    i++;
  }
  flushPara(para);

  return { el: React.createElement('div', null, nodes), toc };
}
