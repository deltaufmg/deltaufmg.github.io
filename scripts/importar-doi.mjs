/**
 * Cria fichas de publicação.
 *   npm run importar -- 10.1590/xxxx [outro DOI...]   a partir de DOIs
 *   npm run importar -- --novidades                   busca nos ORCIDs das pessoas e na comunidade do Zenodo (recursos)
 * As fichas novas passam por revisão antes de entrar no site.
 */
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chaveTitulo, conteudo, fichas, lerYaml } from './comum.mjs';
import { buscaDoi, comGrafia, doisDoOrcid, doZenodo, ficha, limpaDoi, nomeFicha } from './publicacao.mjs';

const argumentos = process.argv.slice(2);
const novidades = argumentos.includes('--novidades');
const existentes = fichas('publicacoes').map((p) => p.dados);
const conhecidos = new Set(existentes.map((p) => p.doi?.toLowerCase()).filter(Boolean));
const titulos = new Set(existentes.map((p) => chaveTitulo(p.titulo)));
const ignorados = new Set((lerYaml('ignorar.yaml').dois ?? []).map((d) => limpaDoi(d)));
const nomes = fichas('pessoas').flatMap((p) => [...(p.dados.variantes ?? []), p.dados.nome]);
const desde = lerYaml('site.yaml').publicacoes_desde ?? 0;
const falhas = [];
const novas = [];
let entradas = argumentos.filter((a) => !a.startsWith('--'));

if (novidades) {
  const fontes = [
    ...fichas('pessoas').filter((p) => p.dados.orcid).map((p) => [`ORCID de ${p.dados.nome}`, () => doisDoOrcid(p.dados.orcid)]),
  ];
  const comunidade = lerYaml('site.yaml').zenodo_comunidade;
  if (comunidade) {
    const existem = new Set(fichas('recursos').map((r) => r.dados.url));
    try {
      for (const r of await doZenodo(comunidade)) {
        const doi = r.url.replace('https://doi.org/', '');
        if (existem.has(r.url) || ignorados.has(doi)) continue;
        writeFileSync(path.join(conteudo, 'recursos', `${nomeFicha(r)}.yaml`), ficha(comGrafia(r, nomes)));
        novas.push(`Recurso: ${r.titulo} (${r.ano}), ${doi}`);
      }
    } catch (e) { falhas.push(`Zenodo: ${e.message}`); }
  }
  if (!fontes.length && !comunidade) console.log('Nenhuma fonte configurada: preencha "orcid" nas fichas de pessoas ou "zenodo_comunidade" em conteudo/site.yaml.');
  for (const [nome, busca] of fontes) {
    try {
      // O que está no Zenodo entra como recurso, pela comunidade do delta.
      entradas.push(...(await busca()).filter((d) => !/10\.5281\/zenodo/i.test(d)));
    } catch (e) { falhas.push(`${nome}: ${e.message}`); }
  }
}

for (const entrada of new Set(entradas)) {
  try {
    const doi = limpaDoi(entrada);
    if (conhecidos.has(doi) || (novidades && ignorados.has(doi))) continue;
    const p = await buscaDoi(doi);
    if (!p.titulo || !p.autores?.length || !p.ano) throw new Error(`metadados incompletos para ${doi}`);
    if (novidades && p.ano < desde) continue;
    if (titulos.has(chaveTitulo(p.titulo))) { console.log(`Já existe uma ficha com este título: ${p.titulo}`); continue; }
    let nome = nomeFicha(p);
    for (let n = 2; existsSync(path.join(conteudo, 'publicacoes', `${nome}.yaml`)); n++) nome = `${nomeFicha(p)}-${n}`;
    writeFileSync(path.join(conteudo, 'publicacoes', `${nome}.yaml`), ficha(comGrafia(p, nomes)));
    conhecidos.add(doi);
    titulos.add(chaveTitulo(p.titulo));
    novas.push(`${p.titulo} (${p.ano}), ${doi}`);
  } catch (e) { falhas.push(`${entrada}: ${e.message}`); }
}

const resumo = [
  novas.length ? `Fichas novas (${novas.length}):\n${novas.map((n) => `- ${n}`).join('\n')}` : 'Nenhuma ficha nova.',
  falhas.length && `Não foi possível importar:\n${falhas.map((f) => `- ${f}`).join('\n')}`,
].filter(Boolean).join('\n\n');
console.log(resumo);
if (process.env.RESUMO) appendFileSync(process.env.RESUMO, `${resumo}\n`);
if (falhas.length && !novidades) process.exit(1);
