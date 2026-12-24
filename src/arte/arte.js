/**
 * Arte do delta: emergência, interseções, redes, conexões, camadas e encaixes.
 *
 * Cada família recebe um título e uma receita opcional e devolve { html, anima }.
 * Nenhuma forma toca a borda da área: todas aparecem inteiras, paradas ou em movimento.
 * O fundo é transparente: a arte fica direto sobre a página, clara ou escura.
 * - html: o desenho inicial, gerado na compilação; aparece mesmo sem JavaScript.
 * - anima(g, laco): põe em movimento o desenho que já está na página.
 * O mesmo título produz sempre o mesmo desenho: página nova não pede arte feita à mão.
 */
export const LARGURA = 960;
export const ALTURA = 640;

/** Três cores de peça e a cor do encontro. */
const PALETAS = [
  ['#1f5bff', '#ff8fc8', '#ffc81f', '#e8283c'],
  ['#ff5fae', '#12a065', '#ffc81f', '#3b1fa8'],
  ['#ffb800', '#6b35e6', '#ff7a2f', '#c81e5a'],
  ['#0f9d62', '#ffc81f', '#7cc8ff', '#1f4be0'],
  ['#6b35e6', '#36c2f0', '#ff8a3c', '#e0218a'],
];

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
const escolhePaleta = (r, k) => PALETAS[k.paleta ?? Math.floor(r() * PALETAS.length)];
const n1 = (v) => v.toFixed(1);

/** 1. Conexões: fitas contínuas que se cruzam e voltam na margem, sem pontas. Peças giram, e as ligações se refazem. */
export function conexoes(titulo, k = {}) {
  const r = sorteio('x' + titulo);
  const p = escolhePaleta(r, k);
  const lado = k.lado || [120, 137.2, 160][Math.floor(r() * 3)];
  // O lado se ajusta para que as peças e as voltas da margem (0,71 lado) caibam inteiras.
  const volta = 1.42;
  const linhas = Math.round(ALTURA / lado - volta);
  const S = (ALTURA - 8) / (linhas + volta);
  const colunas = Math.floor((LARGURA - 8) / S - volta);
  const cruzamentos = k.cruzamentos ?? 0.3 + r() * 0.35;
  const w = S * 0.42;
  const h = S / 2;
  const ox = (LARGURA - colunas * S) / 2;
  const oy = (ALTURA - linhas * S) / 2;
  const cores = p.slice(0, 3);

  const pecas = [];
  for (let j = 0; j < linhas; j++) for (let i = 0; i < colunas; i++) pecas.push({ i, j, cruz: r() < cruzamentos, o: Math.floor(r() * 2), cor: null });

  // Lados: 0 cima, 1 direita, 2 baixo, 3 esquerda.
  const aresta = (i, j, s) => (s === 0 ? `h${i},${j}` : s === 2 ? `h${i},${j + 1}` : s === 3 ? `v${i},${j}` : `v${i + 1},${j}`);
  // Na margem, um arco une cada dupla de fitas vizinhas: meia-volta nos lados, três quartos nos cantos.
  const contorno = [
    ...Array.from({ length: colunas }, (_, i) => [i, 0, 0]),
    ...Array.from({ length: linhas }, (_, j) => [colunas - 1, j, 1]),
    ...Array.from({ length: colunas }, (_, i) => [colunas - 1 - i, linhas - 1, 2]),
    ...Array.from({ length: linhas }, (_, j) => [0, linhas - 1 - j, 3]),
  ];
  const meio = ([i, j, s]) => [ox + i * S + [h, S, h, 0][s], oy + j * S + [0, h, S, h][s]];
  for (let q = 0; q < contorno.length; q += 2) {
    const a = contorno[q];
    const b = contorno[q + 1];
    pecas.push({ margem: [aresta(...a), aresta(...b)], d: `M${meio(a).map(n1).join(' ')}A${n1(h)} ${n1(h)} 0 ${a[2] === b[2] ? 0 : 1} 1 ${meio(b).map(n1).join(' ')}`, cor: null });
  }

  const pares = (c) => (c.cruz ? [[3, 1], [0, 2]] : c.o ? [[0, 1], [2, 3]] : [[0, 3], [1, 2]]);

  /** Cada fita contínua recebe uma cor e, sempre que possível, conserva a que já tinha. */
  function colore() {
    const pai = {};
    const raiz = (x) => (pai[x] === undefined || pai[x] === x ? (pai[x] = x) : (pai[x] = raiz(pai[x])));
    const trechos = [];
    for (const c of pecas) (c.margem ? [c.margem] : pares(c).map((s) => s.map((l) => aresta(c.i, c.j, l)))).forEach(([a, b], n) => {
      pai[raiz(a)] = raiz(b);
      trechos.push([c, n, a]);
    });
    const grupos = {};
    for (const [c, n, a] of trechos) (grupos[raiz(a)] ??= []).push([c, n]);
    const novas = new Map(pecas.map((c) => [c, []]));
    Object.values(grupos).sort((a, b) => b.length - a.length).forEach((grupo, z) => {
      const votos = {};
      for (const [c, n] of grupo) if (c.cor) votos[c.cor[n]] = (votos[c.cor[n]] || 0) + 1;
      const maior = Object.entries(votos).sort((a, b) => b[1] - a[1])[0];
      const cor = maior ? maior[0] : cores[z < 2 ? z : Math.floor(r() * 3)];
      for (const [c, n] of grupo) novas.get(c)[n] = cor;
    });
    for (const [c, cor] of novas) c.cor = cor;
  }

  const fita = (d, cor, n) => `<path d="${d}" fill="none" stroke-width="${w}" class="fita" data-n="${n}" style="stroke:${cor}"/>`;
  const respiro = (d) => `<path d="${d}" fill="none" stroke-width="${w * 1.42}" style="stroke:var(--fundo)"/>`;
  const arco = (x, y, u, v, s) => `M${x * 1.02} ${y * 1.02}L${x} ${y}A${h} ${h} 0 0 ${s} ${u} ${v}L${u * 1.02} ${v * 1.02}`;
  function desenha(c) {
    if (c.margem) return fita(c.d, c.cor[0], 0);
    if (c.cruz) {
      const e = h * 1.02;
      const m = h * 0.72;
      const horizontal = fita(`M${-e} 0H${e}`, c.cor[0], 0);
      const vertical = fita(`M0 ${-e}V${e}`, c.cor[1], 1);
      return c.o ? vertical + respiro(`M${-m} 0H${m}`) + horizontal : horizontal + respiro(`M0 ${-m}V${m}`) + vertical;
    }
    return c.o
      ? fita(arco(0, -h, h, 0, 0), c.cor[0], 0) + fita(arco(0, h, -h, 0, 0), c.cor[1], 1)
      : fita(arco(0, -h, -h, 0, 1), c.cor[0], 0) + fita(arco(h, 0, 0, h, 0), c.cor[1], 1);
  }

  colore();
  const html = pecas.map((c) => `<g${c.margem ? '' : ` transform="translate(${n1(ox + c.i * S + h)} ${n1(oy + c.j * S + h)})"`}><g>${desenha(c)}</g></g>`).join('');

  function anima(g, laco) {
    const nos = [...g.children].map((x) => x.firstElementChild);
    const giram = pecas.map((_, i) => i).filter((i) => !pecas[i].cruz && !pecas[i].margem);
    let proximo = 900;
    let giro = null;
    if (giram.length) laco((z) => {
      if (!giro && z > proximo) {
        giro = { i: giram[Math.floor(Math.random() * giram.length)], z };
        g.append(nos[giro.i].parentNode);
      }
      if (!giro) return;
      const u = Math.min(1, (z - giro.z) / 900);
      const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      const no = nos[giro.i];
      no.setAttribute('transform', `rotate(${90 * e})`);
      if (u < 1) return;
      // Depois de 90°, cada arco ocupa outro canto: a peça é redesenhada no lugar e só então muda de cor.
      const c = pecas[giro.i];
      c.o ^= 1;
      if (!c.o) c.cor.reverse();
      const antes = [...c.cor];
      colore();
      const depois = c.cor;
      c.cor = antes;
      no.removeAttribute('transform');
      no.innerHTML = desenha(c);
      c.cor = depois;
      no.getBoundingClientRect();
      pecas.forEach((q, n) => nos[n].querySelectorAll('.fita').forEach((f) => { f.style.stroke = q.cor[f.dataset.n]; }));
      giro = null;
      proximo = z + 1100;
    });
  }
  return { html, anima };
}

/** 2. Interseções: círculos vizinhos; o encontro tem cor própria e abre e fecha. */
export function intersecoes(titulo, k = {}) {
  const r = sorteio('i' + titulo);
  const p = escolhePaleta(r, k);
  const S = k.lado || [128, 160, 213.4][Math.floor(r() * 3)];
  const diagonal = k.diagonal ?? r() > 0.5;
  const cheios = k.cheios ?? 0.7 + r() * 0.25;
  const circulos = [];
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {
    const x = LARGURA / 2 + (diagonal ? (i - j) * S * 0.7071 : (i + 0.5) * S);
    const y = ALTURA / 2 + (diagonal ? (i + j) * S * 0.7071 : (j + 0.5) * S);
    // Perto da margem o círculo encolhe até caber; onde ficaria pequeno demais, não entra.
    const cabe = Math.min(x, LARGURA - x, y, ALTURA - y) - 4;
    if (cabe > S * 0.26)
      circulos.push({ x, y, cor: p[(r() < 0.16 ? 2 : (i + j) & 1)], fase: r() * 6.28, q: Math.min(cabe / (S * 0.7), r() < cheios ? 1 : 0.5 + r() * 0.2) });
  }
  const pares = [];
  circulos.forEach((a, m) => circulos.forEach((b, n) => { if (n > m && Math.hypot(a.x - b.x, a.y - b.y) < S * 1.02) pares.push([a, b]); }));

  function lente(a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d >= a.r + b.r - 0.5 || d <= Math.abs(a.r - b.r)) return '';
    const m = (a.r * a.r - b.r * b.r + d * d) / (2 * d);
    const q = Math.sqrt(a.r * a.r - m * m);
    const ux = (b.x - a.x) / d;
    const uy = (b.y - a.y) / d;
    const X = a.x + ux * m;
    const Y = a.y + uy * m;
    const inicio = `${n1(X - uy * q)} ${n1(Y + ux * q)}`;
    return `M${inicio}A${n1(a.r)} ${n1(a.r)} 0 0 0 ${n1(X + uy * q)} ${n1(Y - ux * q)}A${n1(b.r)} ${n1(b.r)} 0 0 0 ${inicio}Z`;
  }
  const move = (z) => { for (const c of circulos) c.r = S * (0.625 + 0.075 * Math.sin(z / 1700 + c.fase)) * c.q; };
  const encontros = () => pares.map(([a, b]) => lente(a, b)).join('');

  move(0);
  const html = circulos.map((c) => `<circle cx="${n1(c.x)}" cy="${n1(c.y)}" r="${n1(c.r)}" fill="${c.cor}"/>`).join('') + `<path fill="${p[3]}" d="${encontros()}"/>`;
  const anima = (g, laco) => {
    const nos = g.querySelectorAll('circle');
    const lentes = g.querySelector('path');
    laco((z) => {
      move(z);
      circulos.forEach((c, i) => nos[i].setAttribute('r', n1(c.r)));
      lentes.setAttribute('d', encontros());
    });
  };
  return { html, anima };
}

/** 3. Redes: núcleos que se aproximam, se ligam e se soltam. */
export function redes(titulo, k = {}) {
  const r = sorteio('r' + titulo);
  const p = escolhePaleta(r, k);
  const total = k.nucleos || 17 + Math.floor(r() * 8);
  const nucleos = [];
  for (let q = 0, tentativa = 0; q < total && tentativa < 4000; tentativa++) {
    const R = q < 2 ? 70 + r() * 16 : q < 7 ? 42 + r() * 18 : 20 + r() * 14;
    // A folga cobre o raio e o balanço de 30: o núcleo nunca chega à borda.
    const folga = R + 34;
    const x0 = folga + r() * (LARGURA - 2 * folga);
    const y0 = folga + r() * (ALTURA - 2 * folga);
    if (!nucleos.every((o) => Math.hypot(o.x0 - x0, o.y0 - y0) > o.R + R + 26)) continue;
    // A ordem dos sorteios define o desenho: não alterar.
    nucleos.push({ x0, y0, R, f: r() * 6.28, f2: r() * 6.28, miolo: p[q % 3 === 0 ? 3 : q % 3 === 1 ? 1 : 2], aberto: q < 7 || r() > 0.25 });
    q++;
  }
  // Só há ligação sem outro núcleo no caminho: a rede não se embola.
  const ligacoes = [];
  nucleos.forEach((a, i) => nucleos.forEach((b, j) => {
    if (j <= i) return;
    const x = (a.x0 + b.x0) / 2;
    const y = (a.y0 + b.y0) / 2;
    const q = Math.hypot(a.x0 - b.x0, a.y0 - b.y0) / 2;
    if (nucleos.every((c) => c === a || c === b || Math.hypot(c.x0 - x, c.y0 - y) > q)) ligacoes.push([a, b]);
  }));

  function ponte(a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const v = (d - a.R - b.R) / 165;
    if (v > 1) return '';
    const ux = (b.x - a.x) / d;
    const uy = (b.y - a.y) / d;
    const ya = a.R * Math.sin(0.8);
    const yb = b.R * Math.sin(0.8);
    const xa = a.R * Math.cos(0.8);
    const xb = d - b.R * Math.cos(0.8);
    const w = Math.min(a.R, b.R) * 0.5 * (1 - Math.max(0, v)) ** 1.3 + 7;
    const xm = (a.R + d - b.R) / 2;
    const l = (xm - xa) * 0.55;
    const m = (xb - xm) * 0.55;
    const la = Math.min(l, ya) * 0.72;
    const lb = Math.min(m, yb) * 0.72;
    const z = (x, y) => `${n1(a.x + ux * x - uy * y)} ${n1(a.y + uy * x + ux * y)}`;
    return `M${z(xa, ya)}C${z(xa + la, ya - la)} ${z(xm - l, w)} ${z(xm, w)}C${z(xm + m, w)} ${z(xb - lb, yb - lb)} ${z(xb, yb)}L${z(xb, -yb)}C${z(xb - lb, -yb + lb)} ${z(xm + m, -w)} ${z(xm, -w)}C${z(xm - l, -w)} ${z(xa + la, -ya + la)} ${z(xa, -ya)}Z`;
  }
  const move = (z) => { for (const o of nucleos) { o.x = o.x0 + Math.sin(z / 2600 + o.f) * 30; o.y = o.y0 + Math.cos(z / 3100 + o.f2) * 30; } };
  const pontes = () => ligacoes.map(([a, b]) => ponte(a, b)).join('');

  move(0);
  const html = `<path fill="${p[0]}" d="${pontes()}"/>` + nucleos.map((o) => {
    const c = `cx="${n1(o.x)}" cy="${n1(o.y)}"`;
    return `<circle ${c} r="${n1(o.R)}" fill="${p[0]}"/>${o.aberto ? `<circle ${c} r="${n1(o.R * 0.6)}" fill="${o.miolo}"/>` : ''}`;
  }).join('');
  const anima = (g, laco) => {
    const fios = g.querySelector('path');
    const nos = [...g.querySelectorAll('circle')];
    const donos = nucleos.flatMap((o) => (o.aberto ? [o, o] : [o]));
    laco((z) => {
      move(z);
      nos.forEach((no, i) => { no.setAttribute('cx', n1(donos[i].x)); no.setAttribute('cy', n1(donos[i].y)); });
      fios.setAttribute('d', pontes());
    });
  };
  return { html, anima };
}

/**
 * 4. Emergência, só no Início: peças soltas que seguem uma regra simples, formam uma figura maior e se desfazem.
 * As figuras se alternam: flor, anel e onda. O primeiro quadro já é a flor completa.
 */
export function emergencia(titulo, { total = 230 } = {}) {
  const r = sorteio('m' + titulo);
  const cores = ['#1f5bff', '#ff5fae', '#ffb800', '#12a065', '#6b35e6', '#ff6a2b'];
  const GRAUS = 180 / Math.PI;
  const CICLO = 15000;
  // A ordem dos sorteios define o desenho: não alterar.
  const pecas = Array.from({ length: total }, (_, i) => {
    const cor = cores[Math.floor((i / total) * 5.999)];
    const x = ((i * 0.754877 + r() * 0.03) % 1) * LARGURA;
    const y = ((i * 0.56984 + r() * 0.03) % 1) * ALTURA;
    return { i, cor, x, y, giro: r() * 360, f: r() * 6.28, f2: r() * 6.28, atraso: r() * 2200 };
  });

  // Cada figura diz onde a peça fica no instante z: [x, y, ângulo, tamanho].
  const flor = (p, z) => {
    const q = Math.sqrt((p.i + 0.6) / total);
    const a = p.i * 2.399963 + z / 9000; // ângulo áureo
    return [LARGURA / 2 + Math.cos(a) * q * 286, ALTURA / 2 + Math.sin(a) * q * 286, a * GRAUS, 0.34 + q * 0.95];
  };
  const anel = (p, z) => {
    const faixa = p.i % 5;
    const raio = 150 + faixa * 36;
    const a = (Math.floor(p.i / 5) / Math.ceil(total / 5)) * 2 * Math.PI + faixa * 0.07 + ((faixa % 2 ? 1 : -1) * z) / 14000;
    return [LARGURA / 2 + Math.cos(a) * raio, ALTURA / 2 + Math.sin(a) * raio, a * GRAUS + 90 + (faixa % 2 ? 24 : -24), 0.62 + faixa * 0.09];
  };
  const onda = (p, z) => {
    const linha = p.i % 8;
    const x = ((Math.floor(p.i / 8) + 0.5) / Math.ceil(total / 8)) * 900 + 30;
    const w = x / 150 + z / 2600 + linha * 0.16;
    return [x, ALTURA / 2 + (linha - 3.5) * 44 + Math.sin(w) * 70, Math.atan(Math.cos(w) * 0.47) * GRAUS, 0.92];
  };
  const figuras = [flor, anel, onda];
  const suave = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u ** 3 * (u * (u * 6 - 15) + 10));

  function posicao(p, z) {
    const ciclo = Math.floor(z / CICLO);
    const t = z % CICLO;
    const ida = ciclo === 0 && t < 8200 ? 1 : suave((t - 1200 - p.atraso) / 3000);
    const m = ida * (1 - suave((t - 9200 - p.atraso) / 3000));
    const [x, y, a, s] = figuras[ciclo % 3](p, z);
    // Soltas, as peças já seguem uma corrente comum.
    const x0 = p.x + Math.sin(z / 2300 + p.f) * 34;
    const y0 = p.y + Math.cos(z / 2700 + p.f2) * 34;
    const a0 = 70 * Math.sin(x0 / 210 + z / 4200) + 70 * Math.cos(y0 / 170 - z / 5200) + (p.giro - 180) * 0.1;
    const volta = ((((a - a0) % 360) + 540) % 360) - 180;
    const px = x0 + (x - x0) * m;
    const py = y0 + (y - y0) * m;
    const angulo = a0 + volta * m;
    const tamanho = 0.78 + (s - 0.78) * m;
    // Perto da borda, a peça solta encolhe até sumir, sempre inteira; ao se afastar, cresce de novo.
    const c = Math.abs(Math.cos(angulo / GRAUS));
    const e = Math.abs(Math.sin(angulo / GRAUS));
    const folga = Math.min(Math.min(px, LARGURA - px) - Math.hypot(24 * c, 13 * e) * tamanho, Math.min(py, ALTURA - py) - Math.hypot(24 * e, 13 * c) * tamanho);
    const presenca = suave(folga / (1 + 45 * (1 - m)));
    return `translate(${n1(px)} ${n1(py)}) rotate(${n1(angulo)}) scale(${(tamanho * presenca).toFixed(2)})`;
  }

  const petala = 'M-22 0C-22 -9 -8 -13 4 -12C16 -11 24 -5 24 0C24 5 16 11 4 12C-8 13 -22 9 -22 0Z';
  const html = pecas.map((p) => `<path fill="${p.cor}" d="${petala}" transform="${posicao(p, 0)}"/>`).join('');
  const anima = (g, laco) => {
    const nos = [...g.children];
    laco((z) => pecas.forEach((p, i) => nos[i].setAttribute('transform', posicao(p, z))));
  };
  return { html, anima };
}

/** 5. Camadas: folhas que deslizam umas sobre as outras; onde duas se cruzam, surge outra cor, e onde três, mais uma. */
export function camadas(titulo, k = {}) {
  const r = sorteio('c' + titulo);
  const p = escolhePaleta(r, k);
  const total = k.folhas || 6 + Math.floor(r() * 3);
  const TOMBO = 0.2; // inclinação máxima, em radianos
  const folhas = Array.from({ length: total }, (_, i) => {
    const w = 120 + r() * 90;
    const h = Math.min(ALTURA - 8 - w * Math.sin(TOMBO), 330 + r() * 290);
    // Limites do centro para que a folha caiba inteira em qualquer inclinação e posição.
    const mx = (w + h * Math.sin(TOMBO)) / 2 + 4;
    const my = (h + w * Math.sin(TOMBO)) / 2 + 4;
    const x = mx + ((i + 0.5) / total) * (LARGURA - 2 * mx);
    const y = my + r() * (ALTURA - 2 * my);
    return { w, h, x, y, vai: Math.min(95, x - mx, LARGURA - mx - x), cor: p[i % 3], f: r() * 6.28, f2: r() * 6.28, v: 3600 + r() * 1800 };
  });
  const cantos = (o, z) => {
    const a = TOMBO * Math.sin(z / (o.v * 1.3) + o.f2);
    const x = o.x + o.vai * Math.sin(z / o.v + o.f);
    const c = Math.cos(a);
    const e = Math.sin(a);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + (u * o.w * c - v * o.h * e) / 2, o.y + (u * o.w * e + v * o.h * c) / 2]);
  };
  /** Parte comum a dois polígonos convexos. */
  function comum(a, b) {
    let saida = a;
    for (let i = 0; i < b.length && saida.length; i++) {
      const [x1, y1] = b[i];
      const [x2, y2] = b[(i + 1) % b.length];
      const lado = ([x, y]) => (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
      saida = saida.flatMap((q, n) => {
        const o = saida[(n + 1) % saida.length];
        const m = lado(q);
        const l = lado(o);
        const corte = m < 0 !== l < 0 ? [[q[0] + ((o[0] - q[0]) * m) / (m - l), q[1] + ((o[1] - q[1]) * m) / (m - l)]] : [];
        return m >= 0 ? [q, ...corte] : corte;
      });
    }
    return saida;
  }
  const traca = (q) => (q.length > 2 ? `M${q.map((c) => c.map(n1).join(' ')).join('L')}Z` : '');
  function quadro(z) {
    const formas = folhas.map((o) => cantos(o, z));
    const duplas = [];
    formas.forEach((a, i) => formas.forEach((b, j) => { if (j > i) { const q = comum(a, b); if (q.length > 2) duplas.push([j, q]); } }));
    const triplas = duplas.flatMap(([j, q]) => formas.slice(j + 1).map((c) => comum(q, c)));
    return [...formas.map(traca), duplas.map(([, q]) => traca(q)).join(''), triplas.map(traca).join('')];
  }
  const cores = [...folhas.map((o) => o.cor), p[3], k.tripla || p[2]];
  const html = quadro(0).map((d, i) => `<path fill="${cores[i]}" d="${d}"/>`).join('');
  const anima = (g, laco) => {
    const nos = [...g.children];
    laco((z) => quadro(z).forEach((d, i) => nos[i].setAttribute('d', d)));
  };
  return { html, anima };
}

/** 6. Encaixes: quatro peças iguais formam uma figura, se soltam, giram e se encaixam de outro modo. */
export function encaixes(titulo, k = {}) {
  const r = sorteio('e' + titulo);
  const p = escolhePaleta(r, k);
  // Peças num quadrado de lado 2, com o centro na origem.
  const PECAS = {
    quarto: 'M-1 1V-1A2 2 0 0 1 1 1Z',
    folha: 'M-1 1V0A1 1 0 0 1 0 -1H1V0A1 1 0 0 1 0 1Z',
    triangulo: 'M-1 1V-1L1 1Z',
    arco: 'M-1 1V-1A2 2 0 0 1 1 1H0A1 1 0 0 0 -1 0Z',
  };
  const nomes = Object.keys(PECAS);
  // Centro das seis figuras; m é o meio lado de cada peça.
  const m = 61;
  const figuras = [176, 464].flatMap((y) => [196, 480, 764].map((x) => [x, y]));
  const inicio = Math.floor(r() * nomes.length);
  const CICLO = 7200;
  const pecas = figuras.flatMap(([x, y], n) => {
    const d = PECAS[nomes[(inicio + n) % nomes.length]];
    const troca = r() > 0.5 ? 1 : 0;
    const modo = Math.floor(r() * 4);
    return [0, 1, 2, 3].map((q) => ({ x, y, d, q, modo, atraso: (n * CICLO) / figuras.length + 400, cor: p[(n + (q & 1 ? 1 + troca : 0)) % (n % 2 ? 4 : 3)] }));
  });
  const suave = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u ** 3 * (u * (u * 6 - 15) + 10));
  function posicao(o, z) {
    const t = z - o.atraso;
    const vez = Math.max(0, Math.floor(t / CICLO));
    const u = t < 0 ? 0 : (t % CICLO) / 3000;
    // Solta-se em um terço do tempo, gira solta e volta a se encaixar.
    const solta = suave(u * 3) * (1 - suave(u * 3 - 2));
    const giro = o.modo + vez + suave(u * 2 - 0.5);
    // Quadrantes em ordem horária.
    const sx = [1, 1, -1, -1][o.q];
    const sy = [-1, 1, 1, -1][o.q];
    const longe = m * (1 + 0.3 * solta);
    const angulo = o.q * 90 + 90 * giro;
    return `translate(${n1(o.x + sx * longe)} ${n1(o.y + sy * longe)}) rotate(${n1(angulo % 360)}) scale(${(m * (1 - 0.26 * solta)).toFixed(2)})`;
  }
  const html = pecas.map((o) => `<path fill="${o.cor}" d="${o.d}" transform="${posicao(o, 0)}"/>`).join('');
  const anima = (g, laco) => {
    const nos = [...g.children];
    laco((z) => pecas.forEach((o, i) => nos[i].setAttribute('transform', posicao(o, z))));
  };
  return { html, anima };
}

const familias = { conexoes, intersecoes, redes, emergencia, camadas, encaixes };

/** Cada página principal tem a sua família, sem repetição. */
const receitas = {
  inicio: ['emergencia', {}],
  laboratorio: ['intersecoes', { paleta: 1, lado: 128, diagonal: true, cheios: 0.9 }],
  pessoas: ['redes', { paleta: 4, nucleos: 21 }],
  projetos: ['conexoes', { paleta: 2, lado: 137.2, cruzamentos: 0.6 }],
  publicacoes: ['camadas', { paleta: 3 }],
  recursos: ['encaixes', { paleta: 4 }],
};
/** Página sem família definida: o título escolhe uma destas. */
const automaticas = ['conexoes', 'intersecoes', 'redes', 'camadas', 'encaixes'];

/**
 * A página principal usa a receita da sua seção. Numa ficha (de pessoa ou de projeto), a família é a da seção,
 * e as cores e o desenho saem do título.
 */
export function arte(titulo, secao = '', ficha = false) {
  const [familia, receita] = receitas[secao] ?? [automaticas[[...titulo].length % automaticas.length], {}];
  return familias[familia](titulo, ficha ? {} : receita);
}
