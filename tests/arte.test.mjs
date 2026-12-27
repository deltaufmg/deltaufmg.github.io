/** A passagem entre as páginas termina no arranjo certo, e nenhuma forma toca a borda no caminho. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALTURA, LARGURA, arte } from '../src/arte/arte.js';

const secoes = ['inicio', 'laboratorio', 'pessoas', 'projetos', 'publicacoes', 'recursos', '', 'retrato'];

/** Um elemento de página de mentira, com o mínimo que a arte usa. */
function tela() {
  let nos = [];
  return {
    get children() { return nos; },
    set innerHTML(html) {
      nos = html.split('<g ').slice(1).map((g) => {
        const no = { transform: g.match(/transform="([^"]*)"/)[1], setAttribute: (_, v) => { no.transform = v; }, remove: () => { nos = nos.filter((n) => n !== no); }, children: Array.from({ length: 5 }, () => ({ style: {} })) };
        return no;
      });
    },
  };
}
function mostra(secao, de) {
  const g = tela();
  const a = secao === 'retrato' ? arte('Título', 'pessoas', true, '') : arte('Título', secao);
  g.innerHTML = a.html;
  let quadro;
  const poses = a.anima(g, (f) => { quadro = f; }, de);
  return { g, a, poses, quadro };
}

for (const origem of secoes) for (const destino of secoes) {
  test(`de "${origem}" para "${destino}"`, () => {
    const antes = mostra(origem);
    antes.quadro(origem === 'inicio' ? 12000 : 3000);
    const partida = antes.poses();
    const passagem = mostra(destino, partida);
    const parada = mostra(destino);
    for (let z = 0; z <= 2400; z += 80) {
      passagem.quadro(z);
      for (const [x, y, R] of passagem.poses()) {
        assert.ok(x - R >= 0 && x + R <= LARGURA && y - R >= 0 && y + R <= ALTURA, `forma cortada em ${z} ms`);
      }
    }
    parada.quadro(2400);
    assert.deepEqual(passagem.g.children.map((n) => n.transform), parada.g.children.map((n) => n.transform));
  });
}
