/**
 * Arte do delta: a resposta.
 *
 * Um só elemento percorre o site: duas metades iguais, feitas de faixas. A curva de uma termina onde começa a curva da outra.
 * - Linguagem: cada metade se dirige à outra e continua o que ela começou.
 * - Tecnologia: a linha entre as metades é o meio; o que passa por ela segue em outra posição e com outra cor.
 * - Design: deslocar e rearranjar as mesmas metades produz círculos, espirais, ondas e percursos.
 *
 * Cada página principal tem um arranjo; o início passa por todos.
 * arte() devolve { html, ombros, anima }:
 * - html: o desenho inicial, gerado na compilação; aparece mesmo sem JavaScript.
 * - ombros(z): na página com retrato, centro e raio da curva que recorta os ombros no instante z.
 * - anima(g, laco, de): põe em movimento o desenho que já está na página e devolve uma função que informa onde está cada metade.
 *   Com `de`, as metades da página anterior se reorganizam no arranjo desta: é a transição entre as páginas.
 * O fundo é transparente e nenhuma forma toca a borda da área.
 * O mesmo título produz sempre o mesmo desenho: página nova não pede arte feita à mão.
 */
export const LARGURA = 960;
export const ALTURA = 640;

/** As mesmas seis cores em todo o site. Nenhuma representa uma área do laboratório. */
export const CORES = ['#1f5bff', '#ff5fae', '#ffb800', '#12a065', '#6b35e6', '#ff6a2b'];
const [AZ, RO, AM, VE, VI, LA] = [0, 1, 2, 3, 4, 5];
const METADES = 40;
const FAIXAS = 5;
/** Tempo de cada arranjo no início, em milissegundos. */
const CICLO = 9500;
const GRAUS = 180 / Math.PI;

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

/** Uma metade: [x, y, raio, ângulo, cor ou lista de cores por faixa, fora]. Fora: o arranjo não usa a metade. */
const some = (i) => [LARGURA / 2, ALTURA / 2, 0, i * 15, 0, true];
/** Uma das metades de um par. O deslocamento é contado em faixas: em número inteiro, as curvas continuam uma na outra. */
function dupla(x, y, R, giro, desloca, c1, c2, segunda) {
  const k = ((segunda ? 1 : -1) * desloca * R) / FAIXAS / 2;
  const a = giro / GRAUS;
  return [x + Math.cos(a) * k, y + Math.sin(a) * k, R, giro + (segunda ? 180 : 0), segunda ? c2 : c1];
}

/** Pares da página pessoas: x, y, raio, ângulo e as duas cores. */
const GRUPOS = [
  [176, 186, 112, 20, VI, RO],
  [440, 156, 90, -50, LA, AM],
  [716, 176, 118, 70, AZ, VE],
  [330, 434, 121, -20, RO, LA],
  [600, 450, 96, 35, VE, AZ],
  [822, 466, 88, -70, AM, VI],
  [108, 474, 66, 60, LA, VE],
];

/** Arranjos: dizem onde está a metade i no instante z. */
const arranjos = {
  /** Um par, seis cores: o círculo se desloca e vira espiral. */
  inicio(i, z) {
    if (i > 1) return some(i);
    return dupla(LARGURA / 2, ALTURA / 2, 262, -32 + z / 420, vai(z, 1500, [1, 2, 1, 0], 4200), [AZ, RO, AM, VI, LA], [VE, AZ, RO, AM, VI], i);
  },

  /** Dois diálogos lado a lado, com uma cor em comum. */
  laboratorio(i, z) {
    if (i > 3) return some(i);
    const outro = i >> 1;
    return dupla(outro ? 664 : 296, ALTURA / 2, 166, 90, vai(z, 1200 + outro * 2600, [1, 2, 3, 2]), outro ? RO : AZ, outro ? AM : RO, i & 1);
  },

  /** Pares diferentes, cada um com o seu modo de se encaixar. Não representam pessoas do laboratório. */
  pessoas(i, z) {
    const n = i >> 1;
    const grupo = GRUPOS[n];
    if (!grupo) return some(i);
    const [x, y, R, giro, c1, c2] = grupo;
    return dupla(x, y, R, giro + Math.sin(z / 5200 + n) * 6, vai(z, 700 + n * 900, n % 2 ? [1, 2, 1, 0] : [2, 1, 0, 1], 6300), c1, c2, i & 1);
  },

  /** Cada metade retoma a anterior, e o percurso continua. Surge em uma ponta e some na outra, sempre inteira. */
  projetos(i, z) {
    const linha = i % 2;
    const k = i >> 1;
    if (k > 7) return some(i);
    const anda = (z / 9000) * (linha ? -1 : 1);
    const u = (((k + 0.35 + anda) % 8) + 8) % 8;
    const R = 100 * suave(u / 0.7) * suave((7.3 - u) / 0.7);
    return [LARGURA / 2 + (u - 3.65) * 100, linha ? 462 : 178, R, k % 2 !== linha ? 180 : 0, linha ? [VE, AZ][k % 2] : [LA, VI][k % 2]];
  },

  /** Falas e respostas dispostas em linhas. */
  publicacoes(i, z) {
    const linha = Math.floor(i / 8);
    const k = i % 8;
    if (linha === 4 && k > 4) return some(i);
    const p = passo(z, 500 + linha * 1200 + k * 210, 7600, 1300);
    const lado = (k + linha) % 2;
    const cor = (k * 2 + linha * 5) % 9 === 4 ? RO : (k + linha * 2) % 5 === 1 ? VE : AZ;
    return [127 + k * 101, 96 + linha * 112 + (lado ? -22 : 22) * Math.cos(p * Math.PI), 46, (lado + p) * 180, cor];
  },

  /** As mesmas duas metades em outras combinações. */
  recursos(i, z) {
    if (i > 23) return some(i);
    const n = i >> 1;
    const a = n % 4;
    const b = Math.floor(n / 4);
    const p = passo(z, ((n * 5) % 12) * 430 + 400, 6800, 1700);
    const [c1, c2] = [[AM, VE], [AZ, AM], [LA, AZ], [VE, LA]][(a + b) % 4];
    return dupla(156 + a * 216, 122 + b * 198, 82, ((a + b) % 4) * 45 + p * 90, [0, 1, 2, 1][a], c1, c2, i & 1);
  },
};
/** Leva a metade i do arranjo anterior ao atual, no instante t da passagem. */
function passa(i, t, antes, agora) {
  // A metade que sai encolhe onde está; a que entra cresce no seu lugar, depois que as outras se afastam.
  if (agora[5]) return [antes[0], antes[1], antes[2] * (1 - suave(t / 1000)), antes[3], antes[4], antes[5]];
  if (antes[5]) return [agora[0], agora[1], agora[2] * suave((t - 1300 - i * 18) / 1200), agora[3], agora[4]];
  const m = suave((t - i * 18) / 2000);
  const volta = ((((agora[3] - antes[3]) % 360) + 540) % 360) - 180;
  return [mix(antes[0], agora[0], m), mix(antes[1], agora[1], m), mix(antes[2], agora[2], m), antes[3] + volta * m, agora[4]];
}
/** Duração de uma passagem; entre páginas, ela corre mais depressa. */
const PASSAGEM = 3300;
const PRESSA = 1.9;

const PAGINAS = ['inicio', 'laboratorio', 'pessoas', 'projetos', 'publicacoes', 'recursos'];

const duasCores = (r) => {
  const c1 = Math.floor(r() * 6);
  return [c1, (c1 + 1 + Math.floor(r() * 5)) % 6];
};
/**
 * Página de pessoa com foto: a espiral fica atrás do retrato, com as cores do par da pessoa. `baixo` escolhe a cor da metade de baixo.
 * A inclinação sai do nome e fica perto da horizontal, para os ombros caberem na metade de baixo; a espiral balança de leve em torno dela.
 */
function atras(titulo, baixo) {
  const cores = duasCores(sorteio('p' + titulo));
  const c1 = CORES.includes(baixo) ? CORES.indexOf(baixo) : cores[0];
  const c2 = cores.find((c) => c !== c1);
  const r = sorteio('retrato ' + titulo);
  const giro = (r() < 0.5 ? -1 : 1) * (17 + r() * 8);
  return (i, z) => (i < 2 ? dupla(LARGURA / 2, ALTURA / 2, 250, giro + 6 * Math.sin(z / 2600), 1, c2, c1, i) : some(i));
}

/** Páginas sem arranjo próprio e fichas de pessoas: um par, com cores, inclinação e encaixe tirados do título. */
function par(titulo) {
  const r = sorteio('p' + titulo);
  const [c1, c2] = duasCores(r);
  const giro = r() * 180;
  const inicio = 1 + Math.floor(r() * 2);
  const valores = r() > 0.5 ? [inicio, 0, 1, 3] : [inicio, 3, 1, 0];
  return (i, z) => (i < 2 ? dupla(LARGURA / 2, ALTURA / 2, 230, giro + z / 500, vai(z, 1500, valores), c1, c2, i) : some(i));
}

/** O início mostra a sua figura e depois a de cada página. */
function inicio(i, z) {
  const n = Math.floor(z / CICLO);
  const t = z - n * CICLO;
  // Cada arranjo conta o próprio tempo desde que entra: nenhuma metade muda de ponta durante a passagem.
  const agora = arranjos[PAGINAS[n % 6]](i, t);
  if (n === 0 || t > PASSAGEM) return agora;
  const antes = arranjos[PAGINAS[(n + 5) % 6]](i, t + CICLO);
  return passa(i, t, antes, agora);
}

const transforma = ([x, y, R, a]) => `translate(${n1(x)} ${n1(y)}) rotate(${n1(a)}) scale(${(R / 100).toFixed(3)})`;
const corDaFaixa = (cor, k) => CORES[Array.isArray(cor) ? cor[k] : cor];

/**
 * Arte de uma página. A seção define o arranjo; numa ficha, o par sai do título.
 * @param {string} titulo
 * @param {string} [secao]
 * @param {boolean} [ficha]
 * @param {string} [retrato] A ficha tem foto; pode trazer a cor da metade de baixo.
 */
export function arte(titulo, secao = '', ficha = false, retrato) {
  const onde = retrato !== undefined ? atras(titulo, retrato) : ficha || !arranjos[secao] ? par(titulo) : secao === 'inicio' ? inicio : arranjos[secao];
  // Só entram no desenho as metades que a página usa em algum momento.
  const total = onde === inicio ? METADES : Array.from({ length: METADES }, (_, i) => i).filter((i) => !onde(i, 0)[5]).length;
  const desenha = (quantas, pose) => Array.from({ length: quantas }, (_, i) => {
    const metade = pose(i, 0);
    const faixas = Array.from({ length: FAIXAS }, (_, k) => {
      const r = ((k + 0.5) / FAIXAS) * 100;
      return `<path class="fita" fill="none" stroke-width="12.4" style="stroke:${corDaFaixa(metade[4], k)}" d="M${-r} .3V0A${r} ${r} 0 0 1 ${r} 0V.3"/>`;
    }).join('');
    return `<g transform="${transforma(metade)}">${faixas}</g>`;
  }).join('');
  const anima = (g, laco, de) => {
    // Entre páginas nada surge do vazio: as metades que faltam saem de dentro das que já estão na tela e crescem a caminho do seu lugar; as que sobram fazem o percurso contrário.
    const vindas = de?.filter((m) => !m[5]);
    const passando = Boolean(vindas?.length);
    const encolhida = ([x, y, , a], [, , , , cor]) => [x, y, 0, a, cor];
    const usadas = Array.from({ length: METADES }, (_, i) => i).filter((i) => !onde(i, 0)[5]).length;
    const antes = (i) => vindas[i] ?? encolhida(vindas[i % vindas.length], onde(i, 0));
    const depois = (i, z) => (i < usadas ? onde(i, z) : encolhida(onde(i % usadas, z), vindas[i] ?? some(i)));
    const pose = (i, z) => (!passando || z * PRESSA > PASSAGEM ? onde(i, z) : passa(i, z * PRESSA, antes(i), depois(i, z)));
    if (passando) g.innerHTML = desenha(Math.max(total, vindas.length), antes);
    const nos = [...g.children];
    const cores = nos.map((_, i) => String((passando ? antes(i) : onde(i, 0))[4]));
    let atuais = nos.map((_, i) => pose(i, 0));
    laco((z) => {
      // Terminada a passagem, saem as metades que só a página anterior usava.
      if (nos.length > total && z * PRESSA > PASSAGEM) nos.splice(total).forEach((no) => no.remove());
      atuais = nos.map((no, i) => {
        const metade = pose(i, z);
        no.setAttribute('transform', transforma(metade));
        const cor = String(metade[4]);
        if (cores[i] !== cor) {
          cores[i] = cor;
          [...no.children].forEach((f, k) => { f.style.stroke = corDaFaixa(metade[4], k); });
        }
        return metade;
      });
    });
    return () => atuais.map(([x, y, R, a, cor]) => [x, y, R, a, cor, R < 1]);
  };
  /** A borda de fora da última faixa da metade de baixo. */
  const ombros = (z = 0) => {
    const [x, y, R] = onde(1, z);
    return [x, y, R * 0.962];
  };
  return { html: desenha(total, onde), ombros, anima };
}
