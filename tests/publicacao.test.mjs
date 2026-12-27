import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parse } from 'yaml';
import { comGrafia, deCrossref, deDatacite, deZenodo, ficha, limpaDoi, nomeFicha, palavrasDaPagina } from '../scripts/publicacao.mjs';

test('aceita DOI em diferentes formatos', () => {
  for (const d of ['10.1590/ABC.1', 'https://doi.org/10.1590/abc.1', 'doi: 10.1590/abc.1', 'http://dx.doi.org/10.1590/abc.1']) assert.equal(limpaDoi(d), '10.1590/abc.1');
  assert.throws(() => limpaDoi('abc'));
});

test('converte um artigo do Crossref', () => {
  const p = deCrossref({
    type: 'journal-article', title: ['Título de <i>teste</i>'], subtitle: ['um subtítulo'], language: 'pt', DOI: '10.1/ABC',
    author: [{ given: 'Ana', family: 'Souza', suffix: 'Junior' }, { name: 'Grupo X' }], issued: { 'date-parts': [[2024, 3]] },
    'container-title': ['Revista &amp; Teste'], volume: '17', page: '1-20',
  });
  assert.deepEqual(p, { tipo: 'artigo', titulo: 'Título de teste: um subtítulo', idioma: 'pt', autores: ['Ana Souza Junior', 'Grupo X'], ano: 2024, publicado_em: '2024-03', veiculo: 'Revista & Teste', volume: '17', paginas: '1-20', doi: '10.1/abc' });
  assert.equal(nomeFicha(p), '2024-titulo-de-teste-um-subtitulo');
  assert.deepEqual(parse(ficha(p)).temas, []);
  assert.equal(typeof parse(ficha(p)).volume, 'string');
});

test('converte um registro do DataCite', () => {
  const p = deDatacite({ attributes: { doi: '10.5281/ZENODO.1', titles: [{ title: 'Livro' }], creators: [{ name: 'Souza, Ana' }], publicationYear: 2025, publisher: 'Zenodo', types: { resourceTypeGeneral: 'Book' }, language: 'por' } });
  assert.deepEqual(p, { tipo: 'livro', titulo: 'Livro', idioma: 'pt', autores: ['Ana Souza'], ano: 2025, veiculo: 'Zenodo', doi: '10.5281/zenodo.1' });
});

test('converte um registro do Zenodo', () => {
  const p = deZenodo({ doi: '10.5281/zenodo.2', metadata: { title: 'Guia', creators: [{ name: 'Souza, Ana' }], publication_date: '2026-01-02', resource_type: { type: 'publication', subtype: 'book' }, language: 'por', doi: '10.5281/zenodo.2' } });
  assert.deepEqual(p, { tipo: 'livro', titulo: 'Guia', idioma: 'pt', autores: ['Ana Souza'], ano: 2026, publicado_em: '2026-01-02', veiculo: 'Zenodo', doi: '10.5281/zenodo.2' });
});

test('lê as palavras-chave da página da revista e junta os idiomas', () => {
  const meta = (nome, idioma, texto) => `<meta name="${nome}" xml:lang="${idioma}" content="${texto}"/>`;
  const pagina = meta('citation_keywords', 'en', 'Agency') + meta('citation_keywords', 'en', 'Education')
    + meta('DC.Subject', 'pt', 'Ag&ecirc;ncia') + meta('DC.Subject', 'pt', 'Educação') + meta('DC.Subject', 'en', 'Agency') + meta('DC.Subject', 'en', 'Education');
  assert.deepEqual(palavrasDaPagina(pagina), [{ en: 'Agency', pt: 'Agência' }, { en: 'Education', pt: 'Educação' }]);
  // Listas de tamanhos diferentes não formam pares: nada é adivinhado.
  assert.deepEqual(palavrasDaPagina(meta('citation_keywords', 'en', 'a; b') + meta('citation_keywords', 'pt', 'c')), [{ en: 'a' }, { en: 'b' }]);
  assert.equal(palavrasDaPagina('<html></html>'), undefined);
});

test('nomes importados sem acento recebem a grafia da ficha', () => {
  const p = comGrafia({ autores: ['Ana Souza Junior', 'Bia Lima'] }, ['Ana Souza Júnior']);
  assert.deepEqual(p.autores, ['Ana Souza Júnior', 'Bia Lima']);
});
