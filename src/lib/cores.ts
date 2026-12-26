import { CORES } from '../arte/arte.js';

/** Nomes das cores da arte, na mesma ordem de CORES, para uso nas fichas. */
export const NOMES_DAS_CORES = ['azul', 'rosa', 'amarelo', 'verde', 'violeta', 'laranja'] as const;
export const cor = (nome: (typeof NOMES_DAS_CORES)[number]): string => CORES[NOMES_DAS_CORES.indexOf(nome)];
