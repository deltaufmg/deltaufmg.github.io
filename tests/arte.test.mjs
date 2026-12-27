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
/** Pontos do contorno de fora de um canto, tirados do próprio desenho: as pontas das curvas e o vértice. */
const contorno = (() => {
  const d = [...arte('Título', 'laboratorio').html.matchAll(/ d="M([^L]*)L/g)][4][1];
  return [[0, -100], ...d.split('A').map((t) => t.trim().split(' ').slice(-2).map(Number))];
})();
/** Folga para o arqueamento dos lados entre um ponto e outro. */
const FOLGA = 4;
function dentro([x, y, R, a]) {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  return contorno.every(([px, py]) => {
    const [qx, qy] = [x + ((px * c - py * s) * R) / 100, y + ((px * s + py * c) * R) / 100];
    return qx >= FOLGA && qx <= LARGURA - FOLGA && qy >= FOLGA && qy <= ALTURA - FOLGA;
  });
}
function mostra(secao, de) {
  const g = tela();
  const a = secao === 'retrato' ? arte('Título', 'pessoas', true, true) : arte('Título', secao);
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
      for (const pose of passagem.poses()) assert.ok(dentro(pose), `forma cortada em ${z} ms: ${pose}`);
    }
    parada.quadro(2400);
    assert.deepEqual(passagem.g.children.map((n) => n.transform), parada.g.children.map((n) => n.transform));
  });
}

test('no início, todos os arranjos e passagens cabem na área', () => {
  const { quadro, poses } = mostra('inicio');
  for (let z = 0; z <= 60000; z += 100) {
    quadro(z);
    for (const pose of poses()) assert.ok(dentro(pose), `forma cortada em ${z} ms: ${pose}`);
  }
});

test('todo triângulo leva as três cores da logo', () => {
  for (const secao of ['inicio', 'laboratorio', 'pessoas', 'publicacoes', 'recursos', '', 'retrato']) {
    const { poses } = mostra(secao);
    const usados = poses().filter((p) => !p[5]);
    for (let i = 0; i < usados.length; i += 3) assert.deepEqual(usados.slice(i, i + 3).map((p) => p[4]).sort(), [0, 1, 2], secao);
  }
});
