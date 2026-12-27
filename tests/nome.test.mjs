/** Crie sua arte: o nome define o desenho, as fitas se ligam e nada sai da área. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMATOS, LADO, espiral, larguraDaFita, letras, meiaVolta, parteTracada, passoDaVolta, tamanhoDoNome, LARGURA_NOME } from '../src/arte/nome.js';

const numeros = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
const pontas = (i, volta) => { const n = numeros(meiaVolta(i, volta)); return [n.slice(0, 2), n.slice(-2)]; };

test('o mesmo nome gera a mesma arte, com ou sem acentos e maiúsculas', () => {
  assert.deepEqual(espiral('João'), espiral('joao'));
  assert.notDeepEqual(espiral('João'), espiral('Joana'));
  assert.notDeepEqual(espiral('Amor'), espiral('Roma'));
});

test('nomes curtos se repetem; sem letras, não há desenho', () => {
  assert.equal(letras('Ana').join(''), 'anaanaana');
  assert.equal(letras("Maria d'Ávila-Sá").join(''), 'mariadavilasa');
  for (const vazio of ['', '  ', '123 !']) assert.equal(espiral(vazio), undefined);
});

test('aceita outros alfabetos', () => {
  for (const nome of ['Мария', '美咲', 'محمد', '김민준']) assert.ok(espiral(nome).cores.every((c) => /^#/.test(c)));
});

test('cada letra começa onde terminou a anterior do mesmo braço, e tudo cabe na área', () => {
  for (const total of [8, 9, 17, 60]) for (const { raio, y, altura, nome } of Object.values(FORMATOS)) {
    const volta = passoDaVolta(raio, total);
    for (let i = 0; i < total; i++) {
      const [inicio, fim] = pontas(i, volta);
      if (i > 1) {
        const [, antes] = pontas(i - 2, volta);
        assert.ok(Math.hypot(inicio[0] - antes[0], inicio[1] - antes[1]) < 1.5, `letra ${i} de ${total} solta`);
      }
      assert.ok(Math.hypot(...fim) + larguraDaFita(volta) / 2 <= raio + 1);
    }
    assert.ok(raio < LADO / 2 && y - raio > 0 && y + raio < nome && nome < altura);
  }
});

test('durante a animação, uma letra só começa quando a anterior do braço termina', () => {
  for (let total = 0; total <= 12; total += 0.1) for (let i = 2; i < 14; i++) {
    if (parteTracada(i, total) > 0.001) assert.ok(parteTracada(i - 2, total) > 0.999);
  }
  for (let i = 0; i < 9; i++) assert.equal(parteTracada(i, 9), 1);
});

test('nome longo diminui até caber', () => {
  const mede = (texto, t) => texto.length * t * 0.6;
  assert.ok(mede('n'.repeat(40), tamanhoDoNome('n'.repeat(40), mede)) <= LARGURA_NOME + 0.01);
});
