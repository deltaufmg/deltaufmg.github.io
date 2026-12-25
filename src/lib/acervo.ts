import { getCollection, type CollectionEntry } from 'astro:content';
import { site, traduz } from './idiomas';

export type Pessoa = CollectionEntry<'pessoas'>;
export type Projeto = CollectionEntry<'projetos'>;
export type Publicacao = CollectionEntry<'publicacoes'>;
export type Recurso = CollectionEntry<'recursos'>;

const alfabetica = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
const normaliza = (nome: string) => nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export const pessoas = (await getCollection('pessoas')).sort(
  (a, b) => Number(b.data.lider) - Number(a.data.lider) || alfabetica(a.data.nome, b.data.nome),
);
/** Pessoas por categoria, na ordem em que aparecem no site. */
export const grupos = (['docente', 'pos-graduacao', 'graduacao', 'colaboracao', 'egresso'] as const)
  .map((categoria) => ({ categoria, lista: pessoas.filter((p) => p.data.categoria === categoria) }))
  .filter((g) => g.lista.length);
export const projetos = (await getCollection('projetos')).sort((a, b) => a.data.ordem - b.data.ordem);
/** Do mais recente ao mais antigo; no mesmo ano, quem não tem data vem depois, em ordem alfabética. */
export const publicacoes = (await getCollection('publicacoes', (p) => p.data.ano >= (site.publicacoes_desde ?? 0))).sort(
  (a, b) => b.data.ano - a.data.ano || alfabetica(b.data.publicado_em ?? '', a.data.publicado_em ?? '') || alfabetica(a.data.titulo, b.data.titulo),
);
/** Livro de um capítulo, quando o livro também tem ficha. */
export const livroDe = (d: Publicacao['data']) => publicacoes.find((p) => p.id === d.livro?.id);
export const recursos = (await getCollection('recursos')).sort((a, b) => a.data.ordem - b.data.ordem);
export const temas = await getCollection('temas');

/** Temas em ordem alfabética no idioma da página. */
export const temasEm = (idioma: string) => {
  const nome = (t: (typeof temas)[number]) => traduz(t.data.nome, idioma).texto;
  return [...temas].sort((a, b) => nome(a).localeCompare(nome(b), idioma));
};

const porNome = new Map(pessoas.flatMap((p) => [p.data.nome, ...p.data.variantes].map((n) => [normaliza(n), p] as const)));

/** A ligação entre autoria e pessoa é feita pelo nome: nada precisa ser marcado à mão. */
export const pessoaPorNome = (nome: string) => porNome.get(normaliza(nome));

const inclui = (refs: { id: string }[], id: string) => refs.some((r) => r.id === id);
const assina = (autores: string[], pessoa: Pessoa) => autores.some((a) => pessoaPorNome(a)?.id === pessoa.id);

export const daPessoa = (p: Pessoa) => ({
  projetos: projetos.filter((x) =>
    inclui([...x.data.coordenacao, ...x.data.participantes], p.id) || assina(x.data.equipe.flatMap((e) => [...e.coordenacao, ...e.participantes]), p)),
  publicacoes: publicacoes.filter((x) => assina(x.data.autores, p)),
  recursos: recursos.filter((x) => assina(x.data.autores, p)),
});

/** Uma pessoa ganha página própria assim que houver algo a mostrar nela. */
export const temPagina = (p: Pessoa) => {
  const d = daPessoa(p);
  return Boolean(p.data.bio) || d.projetos.length + d.publicacoes.length + d.recursos.length > 0;
};

/** Instituições parceiras e seus projetos, a partir do campo `equipe` das fichas de projetos. */
export const parceiras = [...new Set(projetos.flatMap((p) => p.data.equipe.map((e) => e.instituicao)))]
  .filter((nome) => nome !== site.instituicao)
  .sort(alfabetica)
  .map((nome) => ({ nome, projetos: projetos.filter((p) => p.data.equipe.some((e) => e.instituicao === nome)) }));
/** Projetos com financiamento informado. */
export const financiados = projetos.filter((p) => p.data.financiamento);

export const doProjeto = (p: Projeto) => ({
  publicacoes: publicacoes.filter((x) => inclui(x.data.projetos, p.id)),
  recursos: recursos.filter((x) => inclui(x.data.projetos, p.id)),
});

export const doTema = (id: string) => ({
  projetos: projetos.filter((x) => inclui(x.data.temas, id)),
  publicacoes: publicacoes.filter((x) => inclui(x.data.temas, id)),
  recursos: recursos.filter((x) => inclui(x.data.temas, id)),
});
