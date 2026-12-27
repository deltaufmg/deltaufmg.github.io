# Conteúdo

Orientações para a equipe do delta autorizada a atualizar o site.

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
  arquivo: ./nome-completo.webp  # na mesma pasta; rosto recortado, fundo transparente
  cor: azul                      # opcional: azul, rosa, amarelo, verde, violeta ou laranja
  centro: 0.5                    # opcional: centro da cabeça na largura da foto, se ela não estiver no meio
  alt: { pt: Descrição da imagem, en: Image description }
```

Com foto, a pessoa aparece em um triângulo de cor lisa, com a espiral ao lado. Sem foto, a página mostra só a arte. `cor` escolhe uma das cores da espiral; o fundo recebe outra cor da pessoa. O enquadramento está em DESIGN.md. A foto aparece na página própria da pessoa, não na lista da página Pessoas.

Todas as pessoas aparecem na página Pessoas, por categoria, com a contagem do que está ligado a cada uma. A pessoa ganha página própria quando houver minibiografia, projeto, publicação ou recurso ligado a ela. A ligação com publicações é feita pelo nome; outras formas do nome entram em `variantes`.

## Publicação: `conteudo/publicacoes/ano-titulo.yaml`

O caminho mais simples é pelo DOI: `npm run importar -- 10.xxxx/yyyy`. Depois, confira os nomes e acrescente `temas` e `projetos`.

```yaml
tipo: artigo     # artigo, capitulo, livro, organizacao, tese, dissertacao, anais, preprint ou outro
titulo: "Título"
idioma: pt       # idioma do título
autores: [Nome Um, Nome Dois]
ano: 2026
publicado_em: "2026-03-15"  # opcional; data informada pela revista
veiculo: "Nome da revista"
volume: "1"
doi: 10.xxxx/yyyy
palavras_chave:  # como estão no trabalho, em cada idioma
  - { pt: agência, en: agency }
temas: [formacao]
projetos: [tecnologias-e-design]
```

As listas vão do trabalho mais recente ao mais antigo. Dentro do ano, `publicado_em` define a ordem; trabalhos sem data vêm depois, em ordem alfabética. A importação por DOI preenche a data quando a revista informa o mês. A data não aparece no site.

Livro organizado e seus capítulos: uma ficha para o livro e uma para cada capítulo assinado por alguém do delta. O campo `livro` do capítulo põe o capítulo abaixo do livro.

```yaml
# 2024-nome-do-livro.yaml
tipo: organizacao   # em `autores`, quem organizou
editora: Nome da editora
local: Cidade
isbn: 978-...
url: página do livro na editora (sem ela, o título leva ao texto_integral)
texto_integral: link para ler, se houver acesso aberto

# 2024-nome-do-capitulo.yaml
tipo: capitulo
livro: 2024-nome-do-livro
paginas: "213-238"
```

Capítulo em livro de outras pessoas não usa `livro`: o título do livro vai em `veiculo`, com `organizadores`, `livro_url` (página do livro na editora), `editora`, `local` e `paginas`.

As palavras-chave vêm da página da revista, quando ela as informa. Elas ficam guardadas na ficha e ainda não aparecem no site. O que a revista não informar fica em branco; nunca invente palavras-chave.

A busca mensal consulta o ORCID das pessoas (publicações) e a comunidade do delta no Zenodo (recursos) e reúne as sugestões em um pull request. Para não receber de novo a sugestão de um trabalho, inclua o DOI em `conteudo/ignorar.yaml`.

O site mostra só publicações a partir do ano em `publicacoes_desde`, em `conteudo/site.yaml`. As fichas anteriores ficam guardadas em `conteudo/publicacoes/`, fora das páginas, e a busca mensal não sugere trabalhos mais antigos.

## Projeto: `conteudo/projetos/nome.yaml`

`titulo` e `resumo` (pt e en), `tipo` (pesquisa, extensao, internacionalizacao, ensino ou ensino-extensao), `coordenacao` (uma ou mais pessoas, incluída a cocoordenação) e `participantes` (nomes dos arquivos de pessoas), `registro` (por exemplo, SIEX/UFMG e o número), `inicio`, `fim`, `financiamento`, `url`, `temas` e `ordem`.

Quem participa ou participou de um projeto e não tem ficha em `conteudo/pessoas/` entra em `outros_participantes`, com o nome por extenso.

Em projeto com outras instituições, use `equipe` no lugar de `coordenacao` e `participantes`. Os nomes são escritos por extenso, e quem está em `conteudo/pessoas/` ganha link sozinho:

```yaml
equipe:
  - instituicao: University of Leeds
    coordenacao: [Nome Completo]
    participantes: [Nome Completo, Nome Completo]
```

As outras instituições de `equipe` e o `financiamento` aparecem sozinhos em Parcerias, na página Laboratório. Escreva o nome da instituição sempre do mesmo modo. Parceria fora de projetos entra em `parcerias`, em `conteudo/site.yaml`.

Projeto com título só em outro idioma: preencha apenas esse idioma em `titulo` (por exemplo, `en`), e ele aparece igual em todas as páginas.

A página projetos agrupa as fichas pelo `tipo`. O grupo aparece sozinho quando recebe o primeiro projeto. Projeto não tem página própria: as informações abrem em menu sanfona, e o link direto é `/projetos/#nome-do-arquivo`.

## Recurso: `conteudo/recursos/nome.yaml`

`titulo`, `tipo` (ferramenta, zine, formacao, material, acervo, divulgacao, dados, instrumento, video ou livro), `descricao` (pt e en), `url`, `autores`, `ano`, `licenca`, `projetos`, `temas` e `ordem`. Com `destaque: true`, o recurso aparece na página inicial (até três, por `ordem`).

## Temas

Os códigos dos temas estão em `conteudo/temas.yaml`. A seção Explore por tema, na página Laboratório, é gerada a partir do campo `temas` de cada ficha. Tema que nenhuma ficha usa aparece em uma frase abaixo da lista.

## Textos e idiomas

Os textos das páginas estão em `conteudo/textos/pt.yaml` e `en.yaml`; contato, redes do rodapé e licença, em `conteudo/site.yaml`. Sem tradução, o site mostra o português e identifica o idioma para leitores de tela. Um idioma novo exige um arquivo a mais em `conteudo/textos/`.

## Cuidados de redação

- Menu e títulos das páginas em minúsculas, em todos os idiomas ("laboratório", "people"). Nomes de pessoas, siglas e títulos de projetos, publicações e recursos mantêm a própria grafia.
- Em inglês, a Faculdade de Letras é "Faculty of Letters".
- "delta" sempre em minúsculas; "sabIA" com esta grafia; "Design Justice" em inglês.
- Não publicar dado sem fonte. Campo desconhecido fica em branco, e `npm run validar` lista o que falta.
- Não incluir dados pessoais além dos que a pessoa autorizou.
