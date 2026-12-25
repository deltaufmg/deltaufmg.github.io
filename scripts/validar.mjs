/**
 * Confere as fichas antes da publicação.
 * Erros impedem a publicação; avisos apontam o que ainda falta completar.
 */
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { chaveTitulo, conteudo, fichas, lerYaml } from './comum.mjs';

const erros = [];
const avisos = [];
const pessoas = fichas('pessoas');
const projetos = fichas('projetos');
const publicacoes = fichas('publicacoes');
const recursos = fichas('recursos');
const temas = Object.keys(lerYaml('temas.yaml'));
const idiomas = readdirSync(path.join(conteudo, 'textos')).map((f) => f.replace('.yaml', ''));
const ids = { pessoas: new Set(pessoas.map((p) => p.id)), projetos: new Set(projetos.map((p) => p.id)), temas: new Set(temas) };

function repetidos(lista, chave, rotulo) {
  const vistos = new Map();
  for (const f of lista) {
    const valor = chave(f.dados);
    if (!valor) continue;
    if (vistos.has(valor)) erros.push(`${rotulo} repetido em ${vistos.get(valor)} e ${f.arquivo}: ${valor}`);
    else vistos.set(valor, f.arquivo);
  }
}
repetidos(pessoas, (d) => d.lattes?.match(/\d{16}/)?.[0], 'Lattes');
repetidos(pessoas, (d) => d.orcid, 'ORCID');
repetidos(pessoas, (d) => d.nome, 'Nome');
repetidos(publicacoes, (d) => d.doi?.toLowerCase(), 'DOI');
repetidos(publicacoes, (d) => d.titulo && chaveTitulo(d.titulo) + d.ano, 'Publicação');
repetidos(recursos, (d) => d.url, 'Link de recurso');

const confere = (f, campo, tipo) => {
  for (const id of f.dados[campo] ?? []) if (!ids[tipo].has(id)) erros.push(`${f.arquivo}: "${id}", em ${campo}, não existe em ${tipo}.`);
};
for (const f of projetos) {
  confere(f, 'coordenacao', 'pessoas');
  confere(f, 'participantes', 'pessoas');
}
for (const f of [...publicacoes, ...recursos]) confere(f, 'projetos', 'projetos');
const desde = lerYaml('site.yaml').publicacoes_desde ?? 0;
for (const f of [...projetos, ...publicacoes, ...recursos]) {
  confere(f, 'temas', 'temas');
  if (!(publicacoes.includes(f) && f.dados.ano < desde) && !f.dados.temas?.length) avisos.push(`${f.arquivo}: sem temas, não aparece em Explore por tema.`);
}

const traducao = (arquivo, campo, valor) => {
  for (const i of idiomas) if (valor && !valor[i]) avisos.push(`${arquivo}: falta ${campo} em "${i}"; o site mostra o texto em português.`);
};
for (const f of projetos) { if (f.dados.titulo?.pt) traducao(f.arquivo, 'titulo', f.dados.titulo); traducao(f.arquivo, 'resumo', f.dados.resumo); }
for (const f of recursos) traducao(f.arquivo, 'descricao', f.dados.descricao);
for (const f of pessoas) traducao(f.arquivo, 'bio', f.dados.bio);

const caminhos = (o, base = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? caminhos(v, `${base}${k}.`) : [`${base}${k}`]));
const padrao = caminhos(lerYaml('textos/pt.yaml'));
for (const i of idiomas) {
  const tem = new Set(caminhos(lerYaml(`textos/${i}.yaml`)));
  for (const c of padrao) if (!tem.has(c)) erros.push(`conteudo/textos/${i}.yaml: falta "${c}".`);
}

for (const f of pessoas) if (!f.dados.lattes && !f.dados.orcid) avisos.push(`${f.arquivo}: sem Lattes nem ORCID.`);
for (const f of publicacoes) if (f.dados.livro && !publicacoes.some((p) => p.id === f.dados.livro)) erros.push(`${f.arquivo}: o livro "${f.dados.livro}" não existe em publicacoes.`);
for (const f of publicacoes) if (f.dados.publicado_em && !String(f.dados.publicado_em).startsWith(`${f.dados.ano}-`)) erros.push(`${f.arquivo}: "publicado_em" e "ano" não combinam.`);
for (const f of publicacoes) if (!f.dados.doi && !f.dados.url && !f.dados.texto_integral && f.dados.tipo !== 'capitulo') avisos.push(`${f.arquivo}: sem DOI nem link.`);
for (const f of publicacoes) if (f.dados.ano >= desde && !['capitulo', 'livro', 'organizacao'].includes(f.dados.tipo) && !f.dados.palavras_chave?.length) avisos.push(`${f.arquivo}: sem palavras-chave.`);
for (const f of projetos) if (!f.dados.coordenacao?.length && !f.dados.equipe?.some((e) => e.coordenacao?.length)) avisos.push(`${f.arquivo}: sem coordenação informada.`);

console.log(`${pessoas.length} pessoas, ${projetos.length} projetos, ${publicacoes.filter((p) => p.dados.ano >= desde).length} publicações a partir de ${desde} (${publicacoes.length} fichas), ${recursos.length} recursos.`);
if (avisos.length) console.log(`\nA completar (${avisos.length}):\n${avisos.map((a) => `  - ${a}`).join('\n')}`);
if (erros.length) {
  console.error(`\nErros (${erros.length}):\n${erros.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log('\nConteúdo válido.');
