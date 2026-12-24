import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const conteudo = path.join(raiz, 'conteudo');

/** Lê todas as fichas de uma pasta de conteudo/. */
export const fichas = (pasta) =>
  readdirSync(path.join(conteudo, pasta))
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => ({ id: f.replace(/\.yaml$/, ''), arquivo: `conteudo/${pasta}/${f}`, dados: parse(readFileSync(path.join(conteudo, pasta, f), 'utf8')) }));

export const lerYaml = (arquivo) => parse(readFileSync(path.join(conteudo, arquivo), 'utf8'));

export const slug = (texto) =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const chaveTitulo = (texto) => slug(texto).replaceAll('-', '');
