/**
 * Gera dist-previa/, uma cópia do site com endereços relativos, que abre em qualquer lugar.
 * Serve para mostrar o site antes de publicar. Uso: npm run previa
 */
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { raiz } from './comum.mjs';

const origem = path.join(raiz, 'dist');
const saida = path.join(raiz, 'dist-previa');
rmSync(saida, { recursive: true, force: true });
cpSync(origem, saida, { recursive: true });
renameSync(path.join(saida, '_astro'), path.join(saida, 'arquivos'));

const nomes = new Map(readdirSync(path.join(saida, 'arquivos')).map((f, i) => [f, `a${i}${path.extname(f)}`]));
for (const [velho, novo] of nomes) renameSync(path.join(saida, 'arquivos', velho), path.join(saida, 'arquivos', novo));

for (const f of readdirSync(saida, { recursive: true }).map(String)) {
  if (/\.xml$/.test(f)) { rmSync(path.join(saida, f)); continue; }
  if (!/\.(html|css|js)$/.test(f)) continue;
  const sobe = '../'.repeat(f.split(path.sep).length - 1) || './';
  let t = readFileSync(path.join(saida, f), 'utf8');
  for (const [velho, novo] of nomes) t = t.replaceAll(`/_astro/${velho}`, `${sobe}arquivos/${novo}`).replaceAll(`./${velho}`, `./${novo}`);
  if (f.endsWith('.html')) {
    t = t.replace(/ href="\/([^"#]*)(#[^"]*)?"/g, (_, c, h = '') => ` href="${sobe}${c}${c === '' || c.endsWith('/') ? 'index.html' : ''}${h}"`);
    t = t.replace(/<link rel="(canonical|alternate)"[^>]*>/g, '');
  }
  writeFileSync(path.join(saida, f), t);
}
console.log('Prévia pronta em dist-previa/.');
