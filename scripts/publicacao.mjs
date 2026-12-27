/** Converte metadados do Crossref, do Zenodo e do DataCite em fichas de conteudo/publicacoes/. */
import { stringify } from 'yaml';
import { slug } from './comum.mjs';

const TIPOS = {
  'journal-article': 'artigo', 'book-chapter': 'capitulo', book: 'livro', monograph: 'livro', 'edited-book': 'organizacao',
  dissertation: 'tese', 'proceedings-article': 'anais', 'posted-content': 'preprint',
  journalarticle: 'artigo', bookchapter: 'capitulo', conferencepaper: 'anais', preprint: 'preprint',
};
// Preserva maiúsculas do original; só remove marcação e espaços repetidos.
const limpa = (t) => t?.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim() || undefined;
const semVazios = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ''));
const idioma = (i) => ({ por: 'pt', eng: 'en', spa: 'es' })[i] ?? i?.slice(0, 2);

/**
 * Reúne palavras-chave em pares por idioma: [{ pt: agência, en: agency }].
 * Só forma pares quando as listas têm o mesmo tamanho; do contrário, usa a primeira lista, sem adivinhar.
 */
export function palavras(entradas) {
  const listas = {};
  for (const [i, bruto] of entradas) {
    for (const p of String(bruto ?? '').split(/[;,]/)) {
      const palavra = limpa(p)?.replace(/\.$/, '');
      if (palavra && !listas[i]?.includes(palavra)) (listas[i] ??= []).push(palavra);
    }
  }
  const [primeira, ...outras] = Object.entries(listas);
  if (!primeira) return undefined;
  const pares = outras.filter(([, l]) => l.length === primeira[1].length);
  return primeira[1].map((p, n) => Object.fromEntries([[primeira[0], p], ...pares.map(([i, l]) => [i, l[n]])]));
}

/** Palavras-chave declaradas na página da publicação, na etiqueta que as revistas usam para o Google Acadêmico. */
export function palavrasDaPagina(html, padrao = 'pt') {
  const etiquetas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([m]) => Object.fromEntries([...m.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((a) => [a[1].toLowerCase(), semHtml(a[2] ?? a[3])])));
  const de = (nome) => etiquetas.filter((e) => e.name?.toLowerCase() === nome && e.content).map((e) => [idioma(e['xml:lang'] ?? e.lang) ?? padrao, e.content]);
  // Algumas revistas só trazem todos os idiomas na segunda etiqueta; as repetições são descartadas.
  return palavras([...de('citation_keywords'), ...de('dc.subject')]);
}

export function limpaDoi(entrada) {
  const doi = entrada.trim().replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').toLowerCase();
  if (!/^10\.\d{4,9}\/\S+$/.test(doi)) throw new Error(`"${entrada}" não é um DOI válido.`);
  return doi;
}

/** Data com mês, para ordenar a lista dentro do ano. Sem mês, ou de outro ano, fica de fora. */
const dataDe = ([a, m, d] = [], ano) => (m && a === ano ? [a, m, d].filter(Boolean).map((n) => String(n).padStart(2, '0')).join('-') : undefined);

export function deCrossref(m) {
  const pessoas = m.author?.length ? m.author : (m.editor ?? []);
  const ano = (m['published-print'] ?? m.published ?? m.issued)?.['date-parts']?.[0]?.[0];
  return semVazios({
    tipo: TIPOS[m.type] ?? 'outro',
    titulo: limpa([m.title?.[0], m.subtitle?.[0]].filter(Boolean).join(': ')),
    idioma: idioma(m.language),
    autores: pessoas.map((a) => limpa(a.name ?? [a.given, a.family, a.suffix].filter(Boolean).join(' '))),
    ano,
    publicado_em: dataDe((m['published-print'] ?? m.published ?? m.issued)?.['date-parts']?.[0], ano),
    veiculo: limpa(m['container-title']?.[0]),
    volume: m.volume, numero: m.issue, paginas: m.page ?? m['article-number'],
    doi: m.DOI?.toLowerCase(),
  });
}

export function deDatacite(d) {
  const a = d.attributes;
  const tipo = (a.types?.resourceType || a.types?.resourceTypeGeneral || '').toLowerCase().replace(/[^a-z]/g, '');
  return semVazios({
    tipo: TIPOS[tipo] ?? 'outro',
    titulo: limpa(a.titles?.[0]?.title),
    idioma: idioma(a.language),
    autores: a.creators.map((c) => limpa(c.givenName ? `${c.givenName} ${c.familyName}` : c.name.includes(', ') ? c.name.split(', ').reverse().join(' ') : c.name)),
    ano: a.publicationYear,
    veiculo: limpa(a.container?.title ?? (typeof a.publisher === 'string' ? a.publisher : a.publisher?.name)),
    doi: a.doi.toLowerCase(),
    palavras_chave: palavras((a.subjects ?? []).filter((s) => !s.subjectScheme).map((s) => [idioma(s.lang ?? a.language) ?? 'pt', s.subject])),
  });
}

export function deZenodo(r) {
  const m = r.metadata;
  const nome = (n) => (n.includes(', ') ? n.split(', ').reverse().join(' ') : n);
  const tipo = (m.resource_type?.subtype ?? m.resource_type?.type ?? '').toLowerCase();
  return semVazios({
    tipo: { article: 'artigo', section: 'capitulo', book: 'livro', thesis: 'tese', conferencepaper: 'anais', preprint: 'preprint' }[tipo] ?? 'outro',
    titulo: limpa(m.title),
    idioma: idioma(m.language),
    autores: m.creators.map((c) => limpa(nome(c.name))),
    ano: Number(m.publication_date?.slice(0, 4)) || undefined,
    publicado_em: m.publication_date?.match(/^\d{4}-\d{2}(-\d{2})?$/)?.[0],
    veiculo: limpa(m.journal?.title ?? m.imprint?.publisher) ?? 'Zenodo',
    doi: (m.doi ?? r.doi).toLowerCase(),
    palavras_chave: palavras((m.keywords ?? []).map((k) => [idioma(m.language) ?? 'pt', k])),
  });
}

const AGENTE = 'Mozilla/5.0 (compatible; importador-de-metadados)';
async function json(url, tentativa = 1) {
  const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': AGENTE }, signal: AbortSignal.timeout(30000) });
  // 429: o serviço pediu para ir mais devagar.
  if (r.status === 429 && tentativa < 5) {
    await new Promise((ok) => setTimeout(ok, 2000 * tentativa));
    return json(url, tentativa + 1);
  }
  if (r.status === 404) return undefined;
  if (!r.ok) throw new Error(`${new URL(url).host} respondeu ${r.status}`);
  return r.json();
}

export async function buscaDoi(doi) {
  const zenodo = doi.match(/^10\.5281\/zenodo\.(\d+)$/)?.[1];
  if (zenodo) {
    const registro = await json(`https://zenodo.org/api/records/${zenodo}`);
    if (registro) return deZenodo(registro);
  }
  const crossref = await json(`https://api.crossref.org/works/${encodeURIComponent(doi)}`);
  if (crossref) {
    // O Crossref não traz palavras-chave; elas vêm da página da revista. Se a página não abrir, a ficha segue sem elas.
    const p = deCrossref(crossref.message);
    const pagina = await fetch(`https://doi.org/${doi}`, { headers: { accept: 'text/html', 'user-agent': AGENTE }, signal: AbortSignal.timeout(30000) })
      .then((r) => (r.ok ? r.text() : ''), () => '');
    return semVazios({ ...p, palavras_chave: palavrasDaPagina(pagina, p.idioma) });
  }
  const datacite = await json(`https://api.datacite.org/dois/${encodeURIComponent(doi)}`);
  if (datacite) return deDatacite(datacite.data);
  throw new Error(`DOI não encontrado no Crossref nem no DataCite: ${doi}`);
}

export async function doisDoOrcid(orcid) {
  const dados = await json(`https://pub.orcid.org/v3.0/${orcid}/works`);
  return (dados?.group ?? []).map((g) => {
    const ids = g['external-ids']?.['external-id'] ?? [];
    return ids.find((i) => i['external-id-type'] === 'doi' && i['external-id-relationship'] !== 'part-of')?.['external-id-value'];
  }).filter(Boolean);
}

/** Registros da comunidade do Zenodo, prontos para virar fichas de recursos. */
export async function doZenodo(comunidade) {
  const dados = await json(`https://zenodo.org/api/records?communities=${encodeURIComponent(comunidade)}&size=25&sort=newest`);
  return (dados?.hits?.hits ?? []).map(recursoZenodo);
}

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
const ACENTOS = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308', cedil: '\u0327' };
const semHtml = (t = '') => t
  .replace(/<[^>]+>/g, ' ')
  .replace(/&([A-Za-z])(acute|grave|circ|tilde|uml|cedil);/g, (_, l, a) => (l + ACENTOS[a]).normalize('NFC'))
  .replace(/&(\w+);/g, (m, e) => ENTIDADES[e] ?? m)
  .replace(/\s+/g, ' ').trim();

export function recursoZenodo(r) {
  const base = deZenodo(r);
  const paragrafos = [...(r.metadata.description ?? '').matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => semHtml(m[1])).filter(Boolean);
  const licenca = r.metadata.license?.id;
  return semVazios({
    titulo: base.titulo,
    idioma: base.idioma,
    tipo: { dataset: 'dados', video: 'video', lesson: 'material' }[r.metadata.resource_type?.type] ?? 'material',
    descricao: { pt: paragrafos[0] ?? semHtml(r.metadata.description) ?? base.titulo },
    // O DOI "de conceito" leva sempre à versão mais recente.
    url: `https://doi.org/${r.conceptdoi ?? base.doi}`,
    autores: base.autores,
    ano: base.ano,
    licenca: licenca?.replace(/^cc-(.+)-(\d\.\d)$/, (_, t, v) => `CC ${t.toUpperCase()} ${v}`),
  });
}

export const nomeFicha = (p) => `${p.ano}-${slug(p.titulo).split('-').slice(0, 6).join('-')}`;
/** Troca o nome importado pela grafia da ficha da pessoa quando a diferença é só de acento: bases externas trazem "Junior" por "Júnior". */
export const comGrafia = (p, nomes) => {
  const grafia = new Map(nomes.map((n) => [slug(n), n]));
  return { ...p, autores: p.autores.map((a) => grafia.get(slug(a)) ?? a) };
};
export const ficha = (p) => stringify({ ...p, temas: [] }, { lineWidth: 0 });
