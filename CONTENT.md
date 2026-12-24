# Conteúdo

Cada pessoa, projeto, publicação ou recurso é um arquivo em `conteudo/`. Um arquivo novo aparece sozinho nas páginas certas, nos dois idiomas. O nome do arquivo vira o endereço: letras minúsculas, sem acento, com hífens.

## Pessoa: `conteudo/pessoas/nome-completo.yaml`

```yaml
nome: Nome Completo
categoria: graduacao        # docente, pos-graduacao, graduacao, colaboracao ou egresso
lattes: http://lattes.cnpq.br/0000000000000000
orcid: 0000-0000-0000-0000  # permite buscar publicações novas
bio:
  pt: Texto breve.
  en: Short text.
```

Só `nome` e `categoria` são obrigatórios. Quem sai do grupo passa a `categoria: egresso`; o arquivo não é apagado, para preservar as ligações. Uma foto exige autorização da pessoa:

```yaml
foto:
  arquivo: ./nome-completo.jpg   # na mesma pasta
  alt: { pt: Descrição da imagem, en: Image description }
```

Todas as pessoas aparecem na página Pessoas, por categoria, com a contagem do que está ligado a cada uma. A pessoa ganha página própria quando houver minibiografia, projeto, publicação ou recurso ligado a ela. A ligação com publicações é feita pelo nome; outras formas do nome entram em `variantes`.

## Publicação: `conteudo/publicacoes/ano-titulo.yaml`

O caminho mais simples é pelo DOI: `npm run importar -- 10.xxxx/yyyy`. Depois, confira os nomes e acrescente `temas` e `projetos`.

```yaml
tipo: artigo     # artigo, capitulo, livro, organizacao, tese, dissertacao, anais, preprint ou outro
titulo: "Título"
idioma: pt       # idioma do título
autores: [Nome Um, Nome Dois]
ano: 2026
veiculo: "Nome da revista"
volume: "1"
doi: 10.xxxx/yyyy
palavras_chave:  # como estão no trabalho, em cada idioma
  - { pt: agência, en: agency }
temas: [formacao]
projetos: [tecnologias-e-design]
```

As palavras-chave vêm da página da revista, quando ela as informa. O site as usa como temas em Explore por tema, na página Publicações, e trata como uma só as que diferem apenas em idioma, maiúsculas ou plural. O que a revista não informar fica em branco; nunca invente palavras-chave.

A busca mensal consulta o ORCID das pessoas (publicações) e a comunidade do delta no Zenodo (recursos) e reúne as sugestões em um pull request. Para não receber de novo a sugestão de um trabalho, inclua o DOI em `conteudo/ignorar.yaml`.

O site mostra só publicações a partir do ano em `publicacoes_desde`, em `conteudo/site.yaml`. As fichas anteriores ficam guardadas em `conteudo/publicacoes/`, fora das páginas, e a busca mensal não sugere trabalhos mais antigos.

## Projeto: `conteudo/projetos/nome.yaml`

`titulo` e `resumo` (pt e en), `tipo` (pesquisa, ensino, extensao ou ensino-extensao), `coordenacao` e `participantes` (nomes dos arquivos de pessoas), `inicio`, `fim`, `financiamento`, `url`, `temas` e `ordem`.

## Recurso: `conteudo/recursos/nome.yaml`

`titulo`, `tipo` (ferramenta, zine, formacao, material, acervo, divulgacao, dados, instrumento, video ou livro), `descricao` (pt e en), `url`, `autores`, `ano`, `licenca`, `projetos`, `temas` e `ordem`. Com `destaque: true`, o recurso aparece na página inicial (até três, por `ordem`).

## Temas

Os códigos dos temas estão em `conteudo/temas.yaml`. A seção Explore por tema, em Pesquisas, é gerada a partir do campo `temas` de cada ficha. A página Recursos tem um mapa igual, só com os recursos. O de Publicações usa as palavras-chave dos trabalhos.

## Textos e idiomas

Os textos das páginas estão em `conteudo/textos/pt.yaml` e `en.yaml`; contato, redes do rodapé e licença, em `conteudo/site.yaml`. Sem tradução, o site mostra o português e identifica o idioma para leitores de tela. Um idioma novo exige um arquivo a mais em `conteudo/textos/`.

## Cuidados de redação

- Menu e títulos das páginas em minúsculas, em todos os idiomas ("laboratório", "people"). Nomes de pessoas, siglas e títulos de projetos, publicações e recursos mantêm a própria grafia.
- Em inglês, a Faculdade de Letras é "Faculty of Letters".
- "delta" sempre em minúsculas; "sabIA" com esta grafia; "Design Justice" em inglês.
- Não publicar dado sem fonte. Campo desconhecido fica em branco, e `npm run validar` lista o que falta.
- Não incluir dados pessoais além dos que a pessoa autorizou.
