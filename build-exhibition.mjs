// The V10 release contains the original HTML, JS, CSS and artwork in
// V10-Exhibition.zip. The two motion packs overlay public/codex/motion.
// To edit, unpack all three into one directory and run Vite there.
// The Pages job builds from the same source without changing the legacy app.
import { build } from 'vite';
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const base = '/artstronomy-2026/';
const root = mkdtempSync(resolve('dist/v10-src-'));
const outDir = resolve('dist/v10');
const pages = resolve('dist/client');
for (const pack of ['Exhibition', 'Planets', 'Scenes']) {
  execFileSync('python3', ['-m', 'zipfile', '-e', 'V10-' + pack + '.zip', root]);
}
await build({
  root, base, configFile: false,
  build: {
    outDir, emptyOutDir: true,
    rollupOptions: { input: join(root, 'codex.html') }
  }
});

// Vite prefixes HTML and CSS URLs. Scope the paths built at runtime too.
function prefixPaths(dir) {
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, file.name);
    if (file.isDirectory()) { prefixPaths(path); continue; }
    if (!/\.(?:html|css|js|json)$/.test(path)) continue;
    const source = readFileSync(path, 'utf8');
    const result = source.replace(/(["'`(=])\/codex\//g, '$1' + base + 'codex/');
    if (source !== result) writeFileSync(path, result);
  }
}
prefixPaths(outDir);
copyFileSync(join(pages, 'index.html'), join(pages, 'original.html'));
cpSync(outDir, pages, { recursive: true });
copyFileSync(join(pages, 'codex.html'), join(pages, 'index.html'));
