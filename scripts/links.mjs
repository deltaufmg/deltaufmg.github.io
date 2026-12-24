/**
 * Verifica os links do site compilado (dist/).
 * Uso: node scripts/links.mjs            links internos e âncoras
 *      node scripts/links.mjs --externos também os links para outros sites
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { raiz } from './comum.mjs';

const dist = path.join(raiz, 'dist');
const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');
const paginas = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const ler = (f) => readFileSync(path.join(dist, f), 'utf8');
const falhas = [];
const externos = new Map();
let total = 0;

for (const pagina of paginas) {
  const html = ler(pagina);
  const local = `${base}/${pagina.replace(/index\.html$/, '')}`;
  for (const [, , valor] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    const alvo = valor.replaceAll('&amp;', '&');
    if (/^(mailto|data):/.test(alvo)) continue;
    if (/^https?:/.test(alvo)) {
      if (html.includes(`<a href="${valor}"`)) externos.set(alvo, pagina);
      continue;
    }
    total++;
    const url = new URL(alvo, `https://x${local}`);
    const caminho = decodeURIComponent(url.pathname);
    if (base && !caminho.startsWith(`${base}/`)) { falhas.push(`${pagina}: ${alvo} está fora da base ${base}`); continue; }
    let arquivo = path.join(dist, caminho.slice(base.length));
    if (caminho.endsWith('/')) arquivo = path.join(arquivo, 'index.html');
    if (!existsSync(arquivo)) { falhas.push(`${pagina}: ${alvo} não existe`); continue; }
    const ancora = decodeURIComponent(url.hash.slice(1));
    if (ancora.startsWith('tema-')) {
      if (!readFileSync(arquivo, 'utf8').includes(`data-tema="${ancora.slice(5)}"`)) falhas.push(`${pagina}: tema ${ancora} não existe`);
    } else if (ancora && !readFileSync(arquivo, 'utf8').includes(`id="${ancora}"`)) falhas.push(`${pagina}: âncora ${alvo} não existe`);
  }
}
console.log(`${paginas.length} páginas e ${total} links internos verificados.`);

if (process.argv.includes('--externos')) {
  // Muitos sites recusam verificações automáticas (401, 403, 429); só contam como quebrados os que não respondem ou dizem que a página não existe.
  await Promise.all([...externos].map(async ([url, pagina]) => {
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (verificador de links)' } });
        await r.body?.cancel();
        if ([404, 410].includes(r.status) || r.status >= 500) throw new Error(`resposta ${r.status}`);
        return;
      } catch (e) {
        if (tentativa === 2) falhas.push(`${pagina}: ${url} (${e.cause?.code ?? e.message})`);
      }
    }
  }));
  console.log(`${externos.size} links externos verificados.`);
}
if (falhas.length) { console.error(`\nLinks com problema (${falhas.length}):\n${falhas.map((f) => `  - ${f}`).join('\n')}`); process.exit(1); }
console.log('Nenhum link com problema.');
