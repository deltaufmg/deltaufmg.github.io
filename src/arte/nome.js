/**
 * Crie sua arte: a espiral do site feita com as letras de um nome.
 *
 * As letras se alternam entre os dois braços da espiral, como fala e resposta. Cada uma acrescenta meia volta, define uma cor e muda a inclinação.
 * O mesmo nome gera sempre a mesma arte. Tudo é calculado no navegador; o nome não é enviado nem guardado.
 */
import { CORES } from './arte.js';

/** Letras de cada cor, na ordem de CORES. Os grupos evitam que letras vizinhas em nomes comuns tenham a mesma cor. */
const GRUPOS = ['ak', 'lrx', 'in', 'bfmopqy', 'cegjvz', 'dhstuw'];
/** Nome curto se repete até somar esta quantidade de letras. */
const MINIMO = 8;
/** Largura da fita em relação à distância entre as voltas. */
const FITA = 0.62;

export const LADO = 1080;
/** Formatos da imagem, em pixels: centro e raio da espiral, linha do nome, do endereço e da logo. */
export const FORMATOS = {
  quadrado: { altura: 1080, y: 448, raio: 356, nome: 958, endereco: 1004 },
  vertical: { altura: 1920, y: 800, raio: 452, nome: 1448, endereco: 1500 },
};
export const MARGEM = 80;
export const LOGO = 132;
/** Largura disponível para o nome, ao lado da logo. */
export const LARGURA_NOME = LADO - 2 * MARGEM - LOGO - 40;
const TAMANHO_NOME = 84;

const semAcento = (c) => c.normalize('NFD')[0].toLowerCase();

/** Letras que entram no desenho: sem acentos, espaços e sinais. */
export function letras(nome) {
  const lista = [...nome.normalize('NFC')].filter((c) => /\p{L}/u.test(c)).map(semAcento);
  if (!lista.length) return [];
  return Array.from({ length: Math.ceil(MINIMO / lista.length) }, () => lista).flat();
}

/** Cor e inclinação da espiral de um nome. Devolve undefined quando não há letras. */
export function espiral(nome) {
  const lista = letras(nome);
  if (!lista.length) return undefined;
  const cores = lista.map((c) => {
    const grupo = GRUPOS.findIndex((g) => g.includes(c));
    return CORES[grupo < 0 ? c.codePointAt(0) % CORES.length : grupo];
  });
  const giro = lista.reduce((soma, c, i) => soma + (c.codePointAt(0) % 31) * (i + 3), 0) % 360;
  return { cores, giro };
}

/** Distância entre as voltas para que uma espiral de `total` letras caiba no raio. `total` pode ser fracionário, durante a animação. */
export const passoDaVolta = (raio, total) => raio / (Math.max(total, 2) / 2 + 0.5 + FITA / 2);
export const larguraDaFita = (volta) => volta * FITA;

/**
 * Traçado da letra i, em torno do ponto (0, 0): meia volta, que começa onde terminou a letra anterior do mesmo braço.
 * `parte` vai de 0 a 1 e serve para desenhá-la aos poucos.
 */
export function meiaVolta(i, volta, parte = 1) {
  const nivel = i >> 1;
  const baixo = (nivel + i) % 2 === 1;
  const lado = baixo ? 1 : -1;
  const r = (nivel + 0.5) * volta;
  const cx = (lado * volta) / 2;
  // Uma sobra mínima nas pontas evita frestas entre letras vizinhas.
  const sobra = 0.4 / r;
  const ponto = (a) => `${(cx - lado * r * Math.cos(a)).toFixed(2)} ${(lado * r * Math.sin(a)).toFixed(2)}`;
  return `M${ponto(-sobra)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${ponto(Math.max(0, Math.min(1, parte)) * Math.PI + sobra)}`;
}

/** Quanto da letra i já está traçado quando a espiral soma `total` letras: cada uma só começa quando termina a anterior do seu braço. */
export const parteTracada = (i, total) => Math.max(0, Math.min(1, (total - i + 1) / 2));

/** Tamanho da letra do nome para caber na linha; `mede` informa a largura do texto em um tamanho. */
export function tamanhoDoNome(nome, mede = (texto, t) => texto.length * t * 0.52) {
  return Math.min(TAMANHO_NOME, (TAMANHO_NOME * LARGURA_NOME) / Math.max(1, mede(nome, TAMANHO_NOME)));
}
