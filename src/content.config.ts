import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { NOMES_DAS_CORES } from './lib/cores';

/** Texto por idioma. O português é obrigatório; os demais entram quando houver tradução. */
const texto = z.object({ pt: z.string() }).catchall(z.string());
const temas = z.array(reference('temas')).default([]);
const fichas = (pasta: string) => glob({ pattern: '*.yaml', base: `./conteudo/${pasta}` });

const pessoas = defineCollection({
  loader: fichas('pessoas'),
  schema: ({ image }) =>
    z.object({
      nome: z.string(),
      categoria: z.enum(['docente', 'pos-graduacao', 'graduacao', 'colaboracao', 'egresso']),
      lider: z.boolean().default(false),
      /** Outras formas do nome usadas em publicações, para ligar autoria e pessoa. */
      variantes: z.array(z.string()).default([]),
      lattes: z.url().optional(),
      orcid: z.string().regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/).optional(),
      pagina: z.url().optional(),
      /** Retrato recortado, com fundo transparente; `cor` escolhe uma das cores da espiral e deixa outra para o fundo; `centro` corrige a posição da cabeça na largura. */
      foto: z.object({ arquivo: image(), cor: z.enum(NOMES_DAS_CORES).optional(), centro: z.number().min(0.3).max(0.7).default(0.5), alt: texto }).optional(),
      bio: texto.optional(),
    }),
});

const projetos = defineCollection({
  loader: fichas('projetos'),
  schema: z.object({
    /** Pode ficar só no idioma original, quando o título não se traduz. */
    titulo: z.record(z.string(), z.string()).refine((t) => Object.keys(t).length > 0, 'Falta o título.'),
    tipo: z.enum(['pesquisa', 'ensino', 'extensao', 'ensino-extensao', 'internacionalizacao']),
    resumo: texto,
    coordenacao: z.array(reference('pessoas')).default([]),
    participantes: z.array(reference('pessoas')).default([]),
    /** Nomes por extenso de quem participa ou participou do projeto e não tem ficha em pessoas. */
    outros_participantes: z.array(z.string()).default([]),
    /** Projeto com outras instituições: nomes por instituição. Quem está em pessoas ganha link pelo nome. */
    equipe: z.array(z.object({
      instituicao: z.string(),
      coordenacao: z.array(z.string()).default([]),
      participantes: z.array(z.string()).default([]),
    })).default([]),
    /** Registro institucional, como SIEX/UFMG e o número. */
    registro: z.string().optional(),
    inicio: z.number().int().optional(),
    fim: z.number().int().optional(),
    financiamento: z.string().optional(),
    url: z.url().optional(),
    temas,
    ordem: z.number().default(99),
  }),
});

const publicacoes = defineCollection({
  loader: fichas('publicacoes'),
  schema: z.object({
    tipo: z.enum(['artigo', 'capitulo', 'livro', 'organizacao', 'tese', 'dissertacao', 'anais', 'preprint', 'outro']),
    titulo: z.string(),
    /** Idioma do título, para leitores de tela. */
    idioma: z.string().default('pt'),
    autores: z.array(z.string()).min(1),
    ano: z.number().int(),
    /** Data informada pela revista, AAAA-MM-DD ou AAAA-MM. Só ordena a lista dentro do ano; não aparece no site. */
    publicado_em: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/)).optional(),
    /** Revista, anais ou, em capítulo avulso, título do livro. */
    veiculo: z.string().optional(),
    /** Capítulo de livro que também tem ficha: nome do arquivo do livro. */
    livro: reference('publicacoes').optional(),
    /** Capítulo de livro sem ficha: quem organizou o livro. */
    organizadores: z.array(z.string()).default([]),
    /** Capítulo de livro sem ficha: página do livro na editora. */
    livro_url: z.url().optional(),
    editora: z.string().optional(),
    local: z.string().optional(),
    isbn: z.string().optional(),
    /** Link para ler a obra completa, em acesso aberto. */
    texto_integral: z.url().optional(),
    volume: z.string().optional(),
    numero: z.string().optional(),
    paginas: z.string().optional(),
    doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
    url: z.url().optional(),
    /** Palavras-chave como aparecem no trabalho: [{ pt: agência, en: agency }]. */
    palavras_chave: z.array(z.record(z.string(), z.string()).refine((p) => Object.keys(p).length > 0)).default([]),
    projetos: z.array(reference('projetos')).default([]),
    temas,
  }),
});

const recursos = defineCollection({
  loader: fichas('recursos'),
  schema: z.object({
    titulo: z.string(),
    idioma: z.string().default('pt'),
    tipo: z.enum(['ferramenta', 'zine', 'formacao', 'material', 'acervo', 'divulgacao', 'dados', 'instrumento', 'video', 'livro']),
    descricao: texto,
    url: z.url(),
    autores: z.array(z.string()).default([]),
    ano: z.number().int().optional(),
    licenca: z.string().optional(),
    projetos: z.array(reference('projetos')).default([]),
    temas,
    destaque: z.boolean().default(false),
    ordem: z.number().default(99),
  }),
});

const listaDeTemas = defineCollection({
  loader: file('./conteudo/temas.yaml'),
  schema: z.object({ nome: texto }),
});

export const collections = { pessoas, projetos, publicacoes, recursos, temas: listaDeTemas };
