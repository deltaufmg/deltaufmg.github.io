/** Temas e conteúdos dos mapas "Explore por tema" de pesquisas, publicações e recursos. */
import { projetos, publicacoes, recursos, temasEm } from './acervo';
import { endereco, htmlLang, textos, traduz } from './idiomas';

export interface TemaDoMapa { id: string; texto: string; lang?: string }
export interface GrupoDoMapa { titulo?: string; itens: { texto: string; lang?: string; href: string; temas: string[] }[] }
interface Mapa { temas: TemaDoMapa[]; grupos: GrupoDoMapa[] }

const l = (i: string, idioma: string) => (i === idioma ? undefined : htmlLang(i));
const ids = (refs: { id: string }[]) => refs.map((r) => r.id);

const osProjetos = (idioma: string) => projetos.map((p) => ({ ...traduz(p.data.titulo, idioma), href: endereco(idioma, 'pesquisa', p.id), temas: ids(p.data.temas) }));
const asPublicacoes = (idioma: string) => publicacoes.map((p) => ({ texto: p.data.titulo, lang: l(p.data.idioma, idioma), href: `${endereco(idioma, 'publicacoes')}#${p.id}`, temas: ids(p.data.temas) }));
const osRecursos = (idioma: string) => recursos.map((r) => ({ texto: r.data.titulo, lang: l(r.data.idioma, idioma), href: `${endereco(idioma, 'recursos')}#${r.id}`, temas: ids(r.data.temas) }));

/** Só entram temas do delta com algum conteúdo neste mapa. */
function comTemas(idioma: string, todos: GrupoDoMapa[]): Mapa {
  const grupos = todos.filter((g) => g.itens.length);
  const usados = new Set(grupos.flatMap((g) => g.itens.flatMap((i) => i.temas)));
  return { grupos, temas: temasEm(idioma).filter((x) => usados.has(x.id)).map((x) => ({ id: x.id, ...traduz(x.data.nome, idioma) })) };
}

export function mapaGeral(idioma: string): Mapa {
  const t = textos(idioma).ficha;
  return comTemas(idioma, [
    { titulo: t.projetos, itens: osProjetos(idioma) },
    { titulo: t.publicacoes, itens: asPublicacoes(idioma) },
    { titulo: t.recursos, itens: osRecursos(idioma) },
  ]);
}

export const mapaDeRecursos = (idioma: string): Mapa => comTemas(idioma, [{ itens: osRecursos(idioma) }]);

type Palavra = Record<string, string>;
/** Iguala maiúsculas, acentos, hífens e o plural simples em "s". */
const chave = (p: string) => p.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((x) => x.replace(/(?<=\w{3})s$/, '')).join('-');

/** Em publicações, os temas são as palavras-chave dos próprios trabalhos. A mesma palavra em português e inglês conta como uma. */
export function mapaDePublicacoes(idioma: string): Mapa {
  const grupos: { id: string; chaves: Set<string>; formas: Palavra }[] = [];
  const daPublicacao = publicacoes.map((p) => p.data.palavras_chave.map((palavra) => {
    const chaves = Object.values(palavra).map(chave);
    const iguais = grupos.filter((g) => chaves.some((c) => g.chaves.has(c)));
    const g = iguais[0] ?? { id: chaves[0], chaves: new Set<string>(), formas: {} };
    if (!iguais.length) grupos.push(g);
    // Uma palavra pode unir duas que pareciam diferentes, como a forma em português e a em inglês.
    for (const outro of iguais.slice(1)) {
      outro.chaves.forEach((c) => g.chaves.add(c));
      g.formas = { ...outro.formas, ...g.formas };
      grupos.splice(grupos.indexOf(outro), 1);
    }
    chaves.forEach((c) => g.chaves.add(c));
    g.formas = { ...palavra, ...g.formas };
    return chaves[0];
  }));
  const grupoDe = (c: string) => grupos.find((g) => g.chaves.has(c))!.id;
  const temas = grupos.map((g) => {
    const i = g.formas[idioma] ? idioma : Object.keys(g.formas)[0];
    const texto = g.formas[i];
    return { id: g.id, texto: texto[0].toLocaleUpperCase(i) + texto.slice(1), lang: l(i, idioma) };
  });
  return {
    temas: temas.sort((a, b) => a.texto.localeCompare(b.texto, idioma)),
    grupos: [{ itens: asPublicacoes(idioma).map((p, n) => ({ ...p, temas: [...new Set(daPublicacao[n].map(grupoDe))] })) }],
  };
}
