// Tiny, dependency-free Markdown toolkit: front matter, md -> html, html -> md.
// Supports what the content uses: headings, paragraphs, lists, tables, blockquotes,
// callouts (> **Note:** ...), hr, bold, italic, inline code and links.

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const slugify = (s) => String(s).toLowerCase()
  .replace(/&amp;|&/g, ' and ').replace(/<[^>]+>/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function parseFrontMatter(src) {
  const m = src.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!mm) continue;
    let v = mm[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else v = v.replace(/^["']|["']$/g, '');
    data[mm[1]] = v;
  }
  return { data, body: m[2] };
}

export function inline(s) {
  // protect code spans
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(`<code>${esc(c)}</code>`); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s).replace(/&quot;/g, '"');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => {
    const ext = /^https?:\/\//.test(href);
    return `<a href="${href}"${ext ? ' rel="noopener noreferrer" target="_blank"' : ''}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
  return s;
}

export function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const toc = [];
  let i = 0;
  const isBlockStart = (l) => /^(#{1,6}\s|>\s?|[-*]\s|\d+\.\s|\|)|^---+\s*$/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    let m;
    if ((m = line.match(/^(#{2,4})\s+(.*)$/))) {
      const level = m[1].length;
      const text = inline(m[2].trim());
      const id = slugify(m[2]);
      if (level === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
      out.push(`<h${level} id="${id}">${text}</h${level}>`);
      i++; continue;
    }
    if (/^---+\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++; }
      const text = buf.join(' ').trim();
      const c = text.match(/^\*\*(Note|Key point|Action|Caution|Example):\*\*\s*(.*)$/);
      if (c) out.push(`<aside class="callout callout--${slugify(c[1])}"><p class="callout__label">${c[1]}</p><p>${inline(c[2])}</p></aside>`);
      else out.push(`<blockquote><p>${inline(text)}</p></blockquote>`);
      continue;
    }

    if (/^\|/.test(line) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const row = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = row(line);
      i += 2;
      const body = [];
      while (i < lines.length && /^\|/.test(lines[i])) { body.push(row(lines[i])); i++; }
      out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${head.map((h) => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }

    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      const ordered = /^\d+\.\s+/.test(line);
      const re = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      const items = [];
      while (i < lines.length && (re.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (re.test(lines[i])) items.push(lines[i].replace(re, ''));
        else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) { buf.push(lines[i].trim()); i++; }
    if (buf.length) out.push(`<p>${inline(buf.join(' '))}</p>`);
    else i++;
  }
  return { html: out.join('\n'), toc };
}

export const wordCount = (s) => (String(s).replace(/<[^>]+>/g, ' ').match(/[A-Za-z0-9₹%'’-]+/g) || []).length;

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&middot;/g, '·').replace(/&rarr;/g, '→');

// Convert the site's own (well-behaved) HTML into Markdown for the .md mirrors and llms-full.txt.
export function htmlToMd(html, { abs = (h) => h } = {}) {
  let s = html;
  s = s.replace(/<!--md:skip-->[\s\S]*?<!--\/md:skip-->/g, '');
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/<(script|style|svg|template|noscript|form|button|select|input|label|canvas)\b[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<(input|img|br|source)\b[^>]*>/gi, (m) => (/^<br/i.test(m) ? ' ' : ''));
  s = s.replace(/\s*\n\s*/g, ' ');

  const inl = (t) => decode(t
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, h, x) => {
      const text = x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (!text) return '';
      if (/^(#|mailto:|tel:|javascript:)/.test(h)) return /^(mailto:|tel:)/.test(h) ? `[${text}](${h})` : text;
      return `[${text}](${abs(h)})`;
    })
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();

  // tables
  s = s.replace(/<table\b[\s\S]*?<\/table>/gi, (t) => {
    const rows = [...t.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) => [...r[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => inl(c[1]).replace(/\|/g, '/')));
    if (!rows.length) return '';
    const head = rows[0];
    return `\n\n| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${rows.slice(1).map((r) => `| ${r.join(' | ')} |`).join('\n')}\n\n`;
  });
  s = s.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, l, t) => `\n\n${'#'.repeat(+l)} ${inl(t)}\n\n`);
  s = s.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `\n- ${inl(t)}`);
  s = s.replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>/gi, (_, t) => `\n\n**${inl(t)}**`);
  s = s.replace(/<dd\b[^>]*>([\s\S]*?)<\/dd>/gi, (_, t) => ` — ${inl(t)}\n`);
  s = s.replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, t) => `\n\n> ${inl(t)}\n\n`);
  s = s.replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_, t) => `\n\n**${inl(t)}**\n\n`);
  s = s.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, t) => `\n\n${inl(t)}\n\n`);
  s = s.replace(/<\/(div|section|article|header|footer|aside|ul|ol|dl|figure|details|main|nav|time)>/gi, '\n\n');
  s = s.split('\n').map((l) => (/^(#{1,6} |- |\| |> |\*\*)/.test(l.trim()) || !/</.test(l) ? l : inl(l))).join('\n');
  s = decode(s.replace(/<[^>]+>/g, ' '));
  s = s.split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n');
  s = s.replace(/\n{3,}/g, '\n\n').replace(/(\n- [^\n]*)\n\n(?=- )/g, '$1\n').trim();
  return s + '\n';
}
