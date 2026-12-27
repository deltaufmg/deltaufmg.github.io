import { parse } from 'yaml';
import siteYaml from '../../conteudo/site.yaml?raw';
import type pt from './textos-tipo';

/**
 * Um idioma novo exige apenas um arquivo em conteudo/textos/ (por exemplo, es.yaml).
 * As páginas e os endereços são gerados a partir dele.
 */
const arquivos = import.meta.glob<string>('../../conteudo/textos/*.yaml', { query: '?raw', import: 'default', eager: true });

export type Textos = pt;
export const PADRAO = 'pt';

const dicionario: Record<string, Textos> = Object.fromEntries(
  Object.entries(arquivos).map(([caminho, bruto]) => [caminho.match(/([\w-]+)\.yaml$/)![1], parse(bruto) as Textos]),
);

export const idiomas = Object.keys(dicionario).sort((a, b) => Number(b === PADRAO) - Number(a === PADRAO));
export const textos = (idioma: string): Textos => dicionario[idioma];
export const htmlLang = (idioma: string) => (idioma === 'pt' ? 'pt-BR' : idioma);

export const site = parse(siteYaml) as {
  nome: string;
  /** Como o delta aparece no campo `equipe` dos projetos; as demais instituições são parceiras. */
  instituicao: string;
  email: string;
  /** Perfis do delta mostrados no rodapé. */
  redes?: { nome: string; url: string }[];
  endereco: string[];
  licenca: { nome: string; url: string };
  /** Primeiro ano das publicações mostradas no site. */
  publicacoes_desde?: number;
  parcerias: { nome: Traduzivel; url: string }[];
};

export type Traduzivel = { [idioma: string]: string };

/** Devolve o texto no idioma pedido ou, na falta dele, em português ou no idioma original, com o `lang` correto. */
export function traduz(valor: Traduzivel, idioma: string): { texto: string; lang?: string } {
  if (valor[idioma]) return { texto: valor[idioma] };
  const original = valor.pt ? 'pt' : Object.keys(valor)[0];
  return { texto: valor[original], lang: htmlLang(original) };
}

export const secoes = ['laboratorio', 'pessoas', 'projetos', 'publicacoes', 'recursos'] as const;
export type Secao = (typeof secoes)[number];
/** Páginas fora do menu principal; aparecem no início e no rodapé. */
export const avulsas = ['arte'] as const;
export type Pagina = 'inicio' | Secao | (typeof avulsas)[number];

/** Endereço de um projeto: a página projetos, com o item já aberto. */
export const enderecoProjeto = (idioma: string, id: string) => `${endereco(idioma, 'projetos')}#${id}`;

/** Endereço de uma página, já com o idioma e a base do GitHub Pages. */
export function endereco(idioma: string, pagina: Pagina, item?: string): string {
  const partes = [
    idioma === PADRAO ? '' : idioma,
    pagina === 'inicio' ? '' : textos(idioma).rotas[pagina],
    item ?? '',
  ].filter(Boolean);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${partes.map((p) => `${p}/`).join('')}`;
}
