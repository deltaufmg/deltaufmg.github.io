/**
 * Gera a imagem que aparece quando alguém compartilha um link do site, uma por idioma,
 * em src/assets/compartilhar-<idioma>.png. Repetir quando mudar a logo, a arte ou o subtítulo.
 * Uso: npm run compartilhar (com outro Chromium: CHROMIUM=/caminho npm run compartilhar)
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { ALTURA, LARGURA, arte } from '../src/arte/arte.js';
import { conteudo, lerYaml, raiz } from './comum.mjs';

const base64 = (arquivo) => readFileSync(path.join(raiz, arquivo)).toString('base64');
const fonte = base64('node_modules/@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2');
const logo = base64('src/assets/logo-delta.png');
const { html } = arte('Design, educação linguística e tecnologias digitais', 'inicio');

const navegador = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const aba = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
for (const idioma of readdirSync(path.join(conteudo, 'textos')).map((f) => f.replace('.yaml', ''))) {
  await aba.setContent(`<!doctype html><html lang="${idioma}"><style>
    @font-face { font-family: Albert; src: url(data:font/woff2;base64,${fonte}); font-weight: 100 900; }
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #fff; color: #12141c; font-family: Albert; position: relative; }
    .texto { position: absolute; left: 72px; top: 0; height: 630px; width: 470px; display: flex; flex-direction: column; justify-content: center; }
    .marca { display: flex; align-items: center; gap: 22px; font-size: 104px; line-height: 1; letter-spacing: -0.04em; }
    img { width: 124px; height: 124px; }
    p { margin-top: 34px; font-size: 40px; line-height: 1.18; font-weight: 300; letter-spacing: -0.025em; text-wrap: balance; }
    svg { position: absolute; right: -80px; top: 21px; width: 882px; height: 588px; }
  </style><svg viewBox="0 0 ${LARGURA} ${ALTURA}">${html}</svg>
  <div class="texto"><div class="marca"><img src="data:image/png;base64,${logo}"><span>delta</span></div><p>${lerYaml(`textos/${idioma}.yaml`).inicio.titulo}</p></div>`);
  await aba.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await aba.screenshot({ path: path.join(raiz, `src/assets/compartilhar-${idioma}.png`) });
  console.log(`src/assets/compartilhar-${idioma}.png`);
}
await navegador.close();
