/**
 * Arte do delta: a resposta, em três cantos.
 *
 * Um só elemento percorre o site: um canto de triângulo, feito de faixas. Três cantos iguais formam o triângulo do nome e da logo.
 * - Linguagem: cada canto continua o que o anterior começou.
 * - Tecnologia: a linha entre os cantos é o meio; o que passa por ela segue em outra posição e com outra cor.
 * - Design: deslocar e rearranjar os mesmos cantos produz triângulos, espirais, ondas e percursos.
 *
 * Os cantos não representam áreas do laboratório.
 * Cada página principal tem um arranjo; o início passa por todos.
 * arte() devolve { html, anima, fundo }:
 * - html: o desenho inicial, gerado na compilação; aparece mesmo sem JavaScript.
 * - anima(g, laco, de): põe em movimento o desenho que já está na página e devolve uma função que informa onde está cada canto.
 *   Com `de`, os cantos da página anterior se reorganizam no arranjo desta: é a transição entre as páginas.
 * - fundo: na página com foto, a cor do triângulo liso atrás da pessoa.
 * O fundo é transparente e nenhuma forma toca a borda da área.
 * O mesmo título produz sempre o mesmo desenho: página nova não pede arte feita à mão.
 */
export const LARGURA = 960;
export const ALTURA = 640;

/** As mesmas seis cores em todo o site. Nenhuma representa uma área do laboratório. */
export const CORES = ['#1f5bff', '#ff5fae', '#ffb800', '#12a065', '#6b35e6', '#ff6a2b'];
const [AZ, RO, AM, VE, VI, LA] = [0, 1, 2, 3, 4, 5];
const CANTOS = 63;
const FAIXAS = 5;
/** Tempo de cada arranjo no início, em milissegundos. */
const CICLO = 9500;
const GRAUS = 180 / Math.PI;

/**
 * A forma: um triângulo de lados arqueados e cantos curvos, na família das curvas da logo. Do centro ao vértice, mede 100.
 * CURVA é o raio do vértice e ARCO, a distância do centro de onde sai a curva dos lados: quanto maior, mais retos eles ficam.
 */
const CURVA = 0.36;
const ARCO = 1.5;
/** Parte de cada faixa que é preenchida; o resto é intervalo. */
const CHEIO = 0.62;
const ESCALA = 100 / (1 + CURVA);
/** Um dos lados: centro e raio do arco, onde ele encontra o vértice de cima e onde está o seu meio. */
const LADO = (() => {
  const cx = -ARCO * Math.cos(30 / GRAUS);
  const cy = ARCO / 2;
  const ate = Math.hypot(cx, cy + 1);
  const raio = ate + CURVA;
  return {
    raio: raio * ESCALA,
    encontro: [(cx - (cx / ate) * raio) * ESCALA, (cy - ((cy + 1) / ate) * raio) * ESCALA],
    meio: [(raio - ARCO) * Math.cos(30 / GRAUS) * ESCALA, (-(raio - ARCO) / 2) * ESCALA],
  };
})();
/** Distância do centro ao meio de um lado, onde um canto encosta no outro. */
const BASE = Math.hypot(...LADO.meio);

/** Números pseudoaleatórios que dependem só do texto. */
function sorteio(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
const n1 = (v) => v.toFixed(1);
const n2 = (v) => v.toFixed(2);

/** Contorno de um canto, do meio de um lado ao meio do outro, no tamanho e. */
function contorno(e, volta) {
  const { raio, encontro: [ex, ey], meio: [mx, my] } = LADO;
  const s = volta ? -1 : 1;
  const arco = (r, x, y) => `A${n2(r * e)} ${n2(r * e)} 0 0 ${volta ? 0 : 1} ${n2(x * e)} ${n2(y * e)}`;
  return `${n2(-mx * s * e)} ${n2(my * e)}${arco(raio, -ex * s, ey)}${arco(CURVA * ESCALA, ex * s, ey)}${arco(raio, mx * s, my)}`;
}
const FITAS = Array.from({ length: FAIXAS }, (_, k) => `M${contorno((k + 1) / FAIXAS)}L${contorno((k + 1 - CHEIO) / FAIXAS, true)}Z`);
const mix = (a, b, m) => a + (b - a) * m;
const suave = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u ** 3 * (u * (u * 6 - 15) + 10));
/** Conta passos no tempo: 0, 1, 2..., com passagem suave de um ao outro. */
const passo = (z, atraso, ciclo, duracao) => {
  const t = z - atraso;
  return t < 0 ? 0 : Math.floor(t / ciclo) + suave((t % ciclo) / duracao);
};
/** Percorre uma lista de valores, parando em cada um. */
const vai = (z, atraso, valores, ciclo = 5200) => {
  const p = passo(z, atraso, ciclo, 2200);
  const q = Math.floor(p);
  return mix(valores[q % valores.length], valores[(q + 1) % valores.length], p - q);
};

/** Um canto: [x, y, raio, ângulo, cor ou lista de cores por faixa, fora]. Fora: o arranjo não usa o canto. */
const some = (i) => [LARGURA / 2, ALTURA / 2, 0, i * 120, 0, true];
/** Um dos três cantos de um triângulo. O deslocamento é contado em faixas: em número inteiro, as curvas continuam umas nas outras. */
function trio(x, y, R, giro, desloca, cores, j) {
  const k = (desloca * BASE * R) / 100 / FAIXAS / Math.sqrt(3);
  const a = (giro + 120 * j) / GRAUS;
  return [x - Math.cos(a) * k, y - Math.sin(a) * k, R, giro + 120 * j, cores[j]];
}

/** Triângulos da página pessoas: x, y, raio, ângulo e as três cores. */
const GRUPOS = [
  [170, 196, 128, 0, [VI, RO, AZ]],
  [418, 150, 92, 180, [LA, AM, RO]],
  [700, 196, 136, 0, [AZ, VE, LA]],
  [312, 424, 118, 180, [RO, LA, AZ]],
  [560, 452, 130, 0, [VE, AZ, LA]],
  [800, 424, 112, 180, [AM, VI, AZ]],
  [108, 470, 76, 0, [LA, VE, RO]],
];

/** Arranjos: dizem onde está o canto i no instante z. */
const arranjos = {
  /** Três cantos, seis cores: o triângulo se abre em espiral, gira e volta a apontar para cima. */
  inicio(i, z) {
    if (i > 2) return some(i);
    return trio(LARGURA / 2, 332, 262, 120 * passo(z, 2600, 4200, 2600), vai(z, 900, [1, 2, 1, 0], 4200), [[AZ, RO, AM, VI, LA], [VE, AZ, RO, AM, VI], [LA, VI, AZ, RO, AM]], i);
  },

  /** Dois diálogos lado a lado, com uma cor em comum. */
  laboratorio(i, z) {
    if (i > 5) return some(i);
    const outro = i > 2;
    return trio(outro ? 672 : 288, outro ? 276 : 364, 194, outro ? 180 : 0, vai(z, 1200 + outro * 2600, [1, 2, 3, 2]), outro ? [RO, AM, LA] : [AZ, RO, VI], i % 3);
  },

  /** Triângulos diferentes, cada um com o seu modo de se encaixar. Não representam pessoas do laboratório. */
  pessoas(i, z) {
    const n = Math.floor(i / 3);
    const grupo = GRUPOS[n];
    if (!grupo) return some(i);
    const [x, y, R, giro, cores] = grupo;
    return trio(x, y, R, giro + Math.sin(z / 5200 + n) * 7, vai(z, 700 + n * 900, n % 2 ? [1, 2, 1, 0] : [2, 1, 0, 1], 6300), cores, i % 3);
  },

  /** Cada canto retoma o anterior, e o percurso continua. Surge em uma ponta e some na outra, sempre inteiro. */
  projetos(i, z) {
    const linha = i % 2;
    const k = i >> 1;
    if (k > 8) return some(i);
    const u = (((k + 0.35 + (z / 9000) * (linha ? -1 : 1)) % 9) + 9) % 9;
    const tamanho = 128;
    const vira = (k + linha) % 2;
    // De um canto ao seguinte, a distância é a que faz as faixas se encontrarem.
    const encaixe = (BASE / 100) * tamanho * (1 + (1 - CHEIO) / FAIXAS);
    const R = tamanho * suave(u / 0.7) * suave((8.3 - u) / 0.7);
    return [LARGURA / 2 + (u - 4.15) * encaixe * Math.cos(30 / GRAUS), (linha ? 462 : 182) + ((vira ? -1 : 1) * encaixe) / 4, R, vira ? 180 : 0, linha ? [VE, AZ, VI][k % 3] : [LA, VI, RO][k % 3]];
  },

  /** Falas e respostas dispostas em linhas. */
  publicacoes(i, z) {
    const n = Math.floor(i / 3);
    const linha = Math.floor(n / 7);
    const k = n % 7;
    if (linha > 2) return some(i);
    const vira = (k + linha) % 2;
    const cor = (k * 2 + linha * 5) % 9 === 4 ? RO : (k + linha * 2) % 5 === 1 ? VE : AZ;
    return trio(138 + k * 114, 132 + linha * 190 + (vira ? -14 : 14), 78, vira ? 180 : 0, vai(z, 500 + linha * 1500 + k * 260, (k * 3 + linha) % 4 ? [0, 1] : [1, 0], 6400), [cor, cor, cor], i % 3);
  },

  /** Os mesmos três cantos em outras combinações. */
  recursos(i, z) {
    const n = Math.floor(i / 3);
    if (n > 11) return some(i);
    const a = n % 4;
    const b = Math.floor(n / 4);
    const vira = (a + b) % 2;
    const cores = [[AM, VE, LA], [AZ, AM, VI], [LA, AZ, RO], [VE, LA, RO]][(a + b) % 4];
    return trio(150 + a * 220, 122 + b * 198 + (vira ? -8 : 8), 84, (vira ? 180 : 0) + ((a + b * 2) % 3) * 120 + 120 * passo(z, ((n * 5) % 12) * 430 + 400, 6800, 1700), [0, 1, 2, 1][a], cores, i % 3);
  },
};
/** Leva o canto i do arranjo anterior ao atual, no instante t da passagem. */
function passa(i, t, antes, agora) {
  // O canto que sai encolhe onde está; o que entra cresce no seu lugar, depois que os outros se afastam.
  if (agora[5]) return [antes[0], antes[1], antes[2] * (1 - suave(t / 1000)), antes[3], antes[4], antes[5]];
  if (antes[5]) return [agora[0], agora[1], agora[2] * suave((t - 1300 - i * 12) / 1200), agora[3], agora[4]];
  const m = suave((t - i * 12) / 2000);
  const volta = ((((agora[3] - antes[3]) % 360) + 540) % 360) - 180;
  return [mix(antes[0], agora[0], m), mix(antes[1], agora[1], m), mix(antes[2], agora[2], m), antes[3] + volta * m, agora[4]];
}
/** Duração de uma passagem; entre páginas, ela corre mais depressa. */
const PASSAGEM = 3300;
const PRESSA = 1.9;

const PAGINAS = ['inicio', 'laboratorio', 'pessoas', 'projetos', 'publicacoes', 'recursos'];

/** Três cores diferentes, tiradas do título. As duas primeiras são as que a pessoa já tinha. */
function tresCores(titulo) {
  const r = sorteio('p' + titulo);
  const c1 = Math.floor(r() * 6);
  const c2 = (c1 + 1 + Math.floor(r() * 5)) % 6;
  const outras = [0, 1, 2, 3, 4, 5].filter((c) => c !== c1 && c !== c2);
  return [c1, c2, outras[Math.floor(sorteio('terceira ' + titulo)() * 4)]];
}
/** Cores da página de pessoa com foto: a primeira é a do triângulo liso atrás dela. `escolhida` entra em segundo lugar. */
function coresDoRetrato(titulo, escolhida) {
  const cores = tresCores(titulo);
  const c1 = CORES.includes(escolhida) ? CORES.indexOf(escolhida) : cores[0];
  const [c2, c3] = cores.filter((c) => c !== c1);
  return [c2, c1, c3];
}
/** A espiral fica ao lado do retrato, com o vértice para baixo, e balança de leve. */
function aoLado(titulo, escolhida) {
  const cores = coresDoRetrato(titulo, escolhida);
  return (i, z) => (i < 3 ? trio(712, 262, 206, 180 + 5 * Math.sin(z / 2600), 1, cores, i) : some(i));
}
/** Triângulo liso que recebe a pessoa: contorno, eixo e ponto mais baixo. */
export const MOLDURA = (() => {
  const [cx, cy, e] = [258, 372, 2.5];
  const { raio, encontro: [ex, ey], meio: [mx, my] } = LADO;
  const lados = [0, 120, 240].map((g) => {
    const a = g / GRAUS;
    const ponto = (x, y) => `${n1(cx + (x * Math.cos(a) - y * Math.sin(a)) * e)} ${n1(cy + (x * Math.sin(a) + y * Math.cos(a)) * e)}`;
    const arco = (r, x, y) => `A${n1(r * e)} ${n1(r * e)} 0 0 1 ${ponto(x, y)}`;
    return `${g ? '' : ponto(-mx, my)}${arco(raio, -ex, ey)}${arco(CURVA * ESCALA, ex, ey)}${arco(raio, mx, my)}`;
  });
  return { d: `M${lados.join('')}Z`, x: cx, pe: cy + BASE * e };
})();

/** Páginas sem arranjo próprio e fichas de pessoas: um triângulo, com cores, sentido da espiral e encaixe tirados do título. */
function proprio(titulo) {
  const r = sorteio('triângulo ' + titulo);
  const cores = tresCores(titulo);
  const sentido = r() < 0.5 ? -1 : 1;
  const valores = r() < 0.5 ? [1, 2, 0] : [2, 1, 0];
  return (i, z) => (i < 3 ? trio(LARGURA / 2, 335, 240, sentido * 120 * passo(z, 3400, 7800, 2600), sentido * vai(z, 1500, valores), cores, i) : some(i));
}

/** O início mostra a sua figura e depois a de cada página. */
function inicio(i, z) {
  const n = Math.floor(z / CICLO);
  const t = z - n * CICLO;
  // Cada arranjo conta o próprio tempo desde que entra: nenhum canto muda de ponta durante a passagem.
  const agora = arranjos[PAGINAS[n % 6]](i, t);
  if (n === 0 || t > PASSAGEM) return agora;
  const antes = arranjos[PAGINAS[(n + 5) % 6]](i, t + CICLO);
  return passa(i, t, antes, agora);
}

const transforma = ([x, y, R, a]) => `translate(${n1(x)} ${n1(y)}) rotate(${n1(a)}) scale(${(R / 100).toFixed(3)})`;
const corDaFaixa = (cor, k) => CORES[Array.isArray(cor) ? cor[k] : cor];

/**
 * Arte de uma página. A seção define o arranjo; numa ficha, o triângulo sai do título.
 * @param {string} titulo
 * @param {string} [secao]
 * @param {boolean} [ficha]
 * @param {string} [retrato] A ficha tem foto; pode trazer uma cor para a espiral.
 */
export function arte(titulo, secao = '', ficha = false, retrato) {
  const onde = retrato !== undefined ? aoLado(titulo, retrato) : ficha || !arranjos[secao] ? proprio(titulo) : secao === 'inicio' ? inicio : arranjos[secao];
  // Só entram no desenho os cantos que a página usa em algum momento.
  const total = onde === inicio ? CANTOS : Array.from({ length: CANTOS }, (_, i) => i).filter((i) => !onde(i, 0)[5]).length;
  const desenha = (quantas, pose) => Array.from({ length: quantas }, (_, i) => {
    const canto = pose(i, 0);
    const faixas = Array.from({ length: FAIXAS }, (_, k) => {
      // O contorno fino, da mesma cor, cobre a emenda entre os cantos.
      return `<path class="fita" fill="currentColor" stroke="currentColor" stroke-width=".5" style="color:${corDaFaixa(canto[4], k)}" d="${FITAS[k]}"/>`;
    }).join('');
    return `<g transform="${transforma(canto)}">${faixas}</g>`;
  }).join('');
  const anima = (g, laco, de) => {
    // Entre páginas nada surge do vazio: os cantos que faltam saem de dentro dos que já estão na tela e crescem a caminho do seu lugar; os que sobram fazem o percurso contrário.
    const vindas = de?.filter((m) => !m[5]);
    const passando = Boolean(vindas?.length);
    const encolhida = ([x, y, , a], [, , , , cor]) => [x, y, 0, a, cor];
    const usadas = Array.from({ length: CANTOS }, (_, i) => i).filter((i) => !onde(i, 0)[5]).length;
    const antes = (i) => vindas[i] ?? encolhida(vindas[i % vindas.length], onde(i, 0));
    const depois = (i, z) => (i < usadas ? onde(i, z) : encolhida(onde(i % usadas, z), vindas[i] ?? some(i)));
    const pose = (i, z) => (!passando || z * PRESSA > PASSAGEM ? onde(i, z) : passa(i, z * PRESSA, antes(i), depois(i, z)));
    if (passando) g.innerHTML = desenha(Math.max(total, vindas.length), antes);
    const nos = [...g.children];
    const cores = nos.map((_, i) => String((passando ? antes(i) : onde(i, 0))[4]));
    let atuais = nos.map((_, i) => pose(i, 0));
    laco((z) => {
      // Terminada a passagem, saem os cantos que só a página anterior usava.
      if (nos.length > total && z * PRESSA > PASSAGEM) nos.splice(total).forEach((no) => no.remove());
      atuais = nos.map((no, i) => {
        const canto = pose(i, z);
        no.setAttribute('transform', transforma(canto));
        const cor = String(canto[4]);
        if (cores[i] !== cor) {
          cores[i] = cor;
          [...no.children].forEach((f, k) => { f.style.color = corDaFaixa(canto[4], k); });
        }
        return canto;
      });
    });
    return () => atuais.map(([x, y, R, a, cor]) => [x, y, R, a, cor, R < 1]);
  };
  const fundo = retrato === undefined ? undefined : CORES[coresDoRetrato(titulo, retrato)[0]];
  return { html: desenha(total, onde), anima, fundo };
}
