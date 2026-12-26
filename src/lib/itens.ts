import type { Item } from '../components/Itens.astro';
import type { Projeto, Recurso } from './acervo';
import { enderecoProjeto, htmlLang, textos, traduz } from './idiomas';

/** Primeira frase do resumo, para apresentar o projeto em uma lista. */
const primeiraFrase = (texto: string, lang: string) => [...new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(texto)][0]!.segment.trim();

export function itemProjeto(p: Projeto, idioma: string, comTexto = false): Item {
  const titulo = traduz(p.data.titulo, idioma);
  const resumo = traduz(p.data.resumo, idioma);
  return {
    titulo: titulo.texto,
    lang: titulo.lang,
    href: enderecoProjeto(idioma, p.id),
    tipo: textos(idioma).tipos[p.data.tipo],
    ...(comTexto && { texto: primeiraFrase(resumo.texto, resumo.lang ?? htmlLang(idioma)), textoLang: resumo.lang }),
  };
}

export function itemRecurso(r: Recurso, idioma: string): Item {
  const descricao = traduz(r.data.descricao, idioma);
  return {
    id: r.id,
    titulo: r.data.titulo,
    lang: r.data.idioma === idioma ? undefined : htmlLang(r.data.idioma),
    href: r.data.url,
    externo: true,
    tipo: textos(idioma).tipos[r.data.tipo],
    texto: descricao.texto,
    textoLang: descricao.lang,
  };
}
