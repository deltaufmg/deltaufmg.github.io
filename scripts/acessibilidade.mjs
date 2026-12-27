/** Verifica as páginas de dist/ com o axe-core (WCAG 2.2 AA), nos temas claro e escuro, em tela larga e estreita. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { fichas, raiz } from './comum.mjs';

const dist = path.join(raiz, 'dist');
const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
const servidor = createServer(async (q, r) => {
  const caminho = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(base.length);
  const arquivo = path.join(dist, caminho.endsWith('/') ? `${caminho}index.html` : caminho);
  try { const b = await readFile(arquivo); r.writeHead(200, { 'content-type': tipos[path.extname(arquivo)] ?? 'text/plain' }).end(b); }
  catch { r.writeHead(404).end(); }
});
await new Promise((ok) => servidor.listen(0, ok));
const origem = `http://localhost:${servidor.address().port}${base}`;

// Uma página de cada tipo, em cada idioma; a de projetos também com um item aberto.
const projeto = fichas('projetos')[0].id;
const candidatas = ['/', '/laboratorio/', '/projetos/', '/publicacoes/', '/recursos/', `/projetos/#${projeto}`, '/pessoas/', '/pessoas/ronaldo-correa-gomes-junior/',
  '/crie-sua-arte/', '/en/make-your-art/', '/en/', '/en/laboratory/', '/en/people/', '/en/projects/', '/en/publications/', '/en/resources/', `/en/projects/#${projeto}`, '/404.html'];
const paginas = candidatas.filter((p) => { const c = p.split('#')[0]; return existsSync(path.join(dist, c, c.endsWith('/') ? 'index.html' : '')); });

const navegador = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const falhas = [];
await Promise.all(['light', 'dark'].flatMap((tema) => [1280, 360].map(async (largura) => {
  const contexto = await navegador.newContext({ colorScheme: tema, reducedMotion: 'reduce', viewport: { width: largura, height: 800 } });
  const aba = await contexto.newPage();
  aba.on('pageerror', (e) => falhas.push(`${aba.url()}: erro de script: ${e.message}`));
  for (const p of paginas) {
    await aba.goto('about:blank');
    await aba.goto(origem + p);
    await aba.evaluate(() => document.fonts.ready);
    if (p.includes('#') && !(await aba.locator('details[open]').count())) falhas.push(`${p}: o projeto não abriu pelo endereço`);
    const sobra = await aba.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (sobra > 0) falhas.push(`${p} (${tema}, ${largura}px): conteúdo ${sobra}px mais largo que a tela`);
    const { violations } = await new AxeBuilder({ page: aba }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    for (const v of violations) falhas.push(`${p} (${tema}, ${largura}px): ${v.id}: ${v.help}: ${v.nodes[0].target}`);
  }
})));
await navegador.close();
servidor.close();
console.log(`${paginas.length} páginas verificadas em 4 combinações de tema e tela.`);
if (falhas.length) { console.error([...new Set(falhas)].map((f) => `  - ${f}`).join('\n')); process.exit(1); }
console.log('Nenhum problema encontrado.');
