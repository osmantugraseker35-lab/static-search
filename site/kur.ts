/** Deneme sitesi: `icerik` klasöründeki README'leri sayfa yapar ve arabul ile dizinler. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';
import { Marked } from 'marked';

import { lower } from '../src/lang/letters.ts';

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const output = here('../_site');
const OWNER = 'osmantugraseker35-lab';

const escape = (text: string): string => text.replace(/[&<>"]/g, (letter) => `&#${letter.charCodeAt(0)};`);
const slug = (text: string): string => lower(text.replace(/<[^>]+>/g, '')).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

function render(repo: string, markdown: string): { title: string; body: string } {
  let title = repo;
  const used = new Set<string>();
  const outside = (href: string, base: string): string => (/^(https?:|#|mailto:)/.test(href) ? href : `${base}/${OWNER}/${repo}/${base.includes('raw') ? 'HEAD' : 'blob/HEAD'}/${href}`);
  const marked = new Marked({
    walkTokens(token) {
      if (token.type === 'link') token.href = outside(token.href, 'https://github.com');
      if (token.type === 'image') token.href = outside(token.href, 'https://raw.githubusercontent.com');
    },
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        if (depth === 1) title = text.replace(/<[^>]+>/g, '');
        let id = slug(text);
        while (used.has(id)) id += '-2';
        used.add(id);
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
    },
  });
  return { body: marked.parse(markdown, { async: false }), title };
}

rmSync(output, { recursive: true, force: true });
const repos = readdirSync(here('icerik')).map((name) => name.replace(/\.md$/, ''));
for (const repo of repos) {
  const { title, body } = render(repo, readFileSync(here(`icerik/${repo}.md`), 'utf8'));
  mkdirSync(`${output}/${repo}`, { recursive: true });
  writeFileSync(`${output}/${repo}/index.html`, `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<script>try { const t = localStorage.getItem('arabul-tema'); if (t === 'koyu' || t === 'acik') document.documentElement.dataset.tema = t; } catch {}</script>
<link rel="stylesheet" href="../ana.css">
<script type="module" src="../tema.js"></script>
<script type="module" src="../arabul/arabul.js"></script>
</head>
<body>
<main class="yazi">
<nav class="ust" lang="en"><a href="../">Static Search demo</a> <a href="https://github.com/${OWNER}/${repo}">Open on GitHub</a> <button type="button" class="tema" data-anahtar="arabul-tema" data-koyu="Dark theme" data-acik="Light theme" hidden></button> <arabul-kutusu etiket="Search"></arabul-kutusu></nav>
<script>try { var q = new URLSearchParams(location.search).get('lang'); if (q === 'tr' || q === 'en') localStorage.setItem('static-search:language', q); if (localStorage.getItem('static-search:language') === 'tr') { var n = document.querySelector('nav.ust'), a = n.querySelectorAll('a'), b = n.querySelector('.tema'), s = n.querySelector('arabul-kutusu'); n.lang = 'tr'; a[0].textContent = 'arabul denemesi'; a[1].textContent = "GitHub'da aç"; b.dataset.koyu = 'Koyu tema'; b.dataset.acik = 'Açık tema'; s.setAttribute('etiket', 'Ara'); } } catch {}</script>
${body}
</main>
</body>
</html>
`);
}
writeFileSync(`${output}/index.html`, readFileSync(here('ana.html'), 'utf8').replace('{{SAYFA}}', String(repos.length)));
await build({ entryPoints: [here('ana.ts'), here('isci.ts'), here('tema.ts'), here('ana.css')], outdir: output, bundle: true, minify: true, format: 'esm', loader: { '.woff2': 'file', '.woff': 'empty' } });
execFileSync(process.execPath, [here('../dist/cli.js'), output, '--haric', 'index.html'], { stdio: 'inherit' });
