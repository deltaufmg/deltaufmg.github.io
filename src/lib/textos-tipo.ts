type Grupo = Record<string, string>;

/** Estrutura dos arquivos em conteudo/textos/. */
export default interface Textos {
  nome_idioma: string;
  subtitulo: string;
  instituicao: string;
  menu: Grupo;
  rotas: Record<'laboratorio' | 'pessoas' | 'projetos' | 'publicacoes' | 'recursos' | 'arte', string>;
  interface: Grupo;
  inicio: Grupo;
  laboratorio: Record<'titulo' | 'texto' | 'sobre' | 'conexoes' | 'conexoes_texto' | 'conexoes_resultado' | 'conexoes_outros' | 'pessoas' | 'parcerias' | 'contato', string> & { sobre_texto: string[] };
  pessoas: Grupo;
  projetos: Grupo;
  publicacoes: Grupo;
  recursos: Grupo;
  arte: Grupo;
  ficha: Grupo;
  categorias: Grupo;
  /** Singular e plural. */
  contagem: Record<'projetos' | 'publicacoes' | 'recursos', [string, string]>;
  tipos: Grupo;
}
