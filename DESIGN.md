# Sistema de design

Direção aprovada: base clara e tipografia leve, com muito espaço em branco, e uma **arte generativa** na abertura de cada página. As formas translúcidas do primeiro esboço foram recusadas e não devem voltar.

## Princípios

1. Sutileza: o laboratório reúne perspectivas diferentes de design. Nenhuma forma ou cor representa um eixo ou área.
2. Um momento de cor por página: a arte da abertura. O restante é neutro.
3. Conteúdo novo nunca exige arte nova.
4. Listas e linhas finas no lugar de cards, sombras e botões arredondados.

## Logo

`src/assets/logo-delta.png`, sem redesenho, distorção ou recorte. O site gera as versões menores.

## Cor

Definidas em `src/styles/tokens.css`, com valores para fundo claro e escuro.

| Nome | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `--fundo` | #ffffff | #0b101a | Fundo |
| `--tinta` | #12141c | #f1f2f6 | Texto |
| `--apoio` | #5b5f6b | #a5abba | Texto secundário |
| `--linha` | #dfe1e6 | #29303f | Divisões |
| `--acento` | #0a55d6 | #7cb8ff | Links e foco |

As cores `--logo-*` são só para desenho, nunca para texto. O site segue a preferência do sistema até que a pessoa escolha um fundo.

## Tipografia

Albert Sans, servida pelo próprio site. Títulos em peso 300, texto em 400, rótulos em 500. Os tamanhos (`--t-*`) são fluidos.

O menu e os títulos das páginas ficam em minúsculas, como o nome delta, em todos os idiomas. Mantêm a grafia própria: nomes de pessoas, siglas e títulos de projetos, publicações e recursos. Títulos de seção e textos corridos seguem a grafia comum. As minúsculas estão no texto, não no CSS, para não alterar siglas e nomes.

## Grade e espaço

Largura máxima de 77,5rem. Duas colunas na proporção 4:8 a partir de 860–900 px; uma coluna abaixo disso. Espaços em `--e1` a `--e6`.

## Componentes

- `Cena`: abertura de todas as páginas, com texto e arte lado a lado.
- `Bloco`: seção com título à esquerda.
- `Itens` e `Publicacoes`: listas.
- `Conexoes`: seção Explore por tema, que abre com um tema escolhido e diz em uma frase o que está à mostra; as linhas usam as cores da logo e só aparecem para o tema escolhido.
- `Filtro`: botões de tema que filtram a lista da página Recursos.
- `Externo`: link para outro site, com seta e aviso para leitores de tela.

## Arte

O código está em `src/arte/arte.js`. Cada página principal tem a sua família, sem repetição:

| Página | Família | Desenho |
| --- | --- | --- |
| Início | Emergência | Peças soltas que se organizam em flor, anel e onda e se desfazem |
| Laboratório | Interseções | Círculos cujo encontro tem cor própria |
| Pessoas | Redes | Núcleos que se aproximam, se ligam e se soltam |
| Pesquisas | Conexões | Fitas que se cruzam e se refazem |
| Publicações | Camadas | Folhas que deslizam umas sobre as outras e criam outra cor onde se cruzam |
| Recursos | Encaixes | Peças iguais que formam uma figura, se soltam, giram e se encaixam de outro modo |

- A página de uma pessoa ou de um projeto herda a família da seção. As cores e o desenho saem do título, iguais em português e inglês.
- Seção nova: enquanto não tiver família própria, o título escolhe uma das cinco famílias das páginas internas, e nada quebra. Para manter uma família por página, crie outra em `arte.js` e registre-a em `receitas`.
- O desenho inicial é gerado na compilação e aparece sem JavaScript.
- O fundo é transparente: a arte fica direto sobre a página, clara ou escura. Cor nova precisa aparecer bem nos dois.
- Cinco paletas na constante `PALETAS`; as páginas principais têm receita própria em `receitas`.
- Nenhuma forma aparece cortada. Cada uma surge e some aos poucos, já inteira, antes de tocar a borda. Vale também para a arte parada, no celular e no computador. Nas conexões, as fitas voltam na margem em curvas.
- A arte é decorativa: a informação fica no texto.

## Movimento

`--rapido` (0,2 s) para estados e `--lento` (0,7 s) para o traçado das conexões. A arte se move devagar, para quando sai da tela e tem um botão de pausa, exigido pela WCAG 2.2.2. A preferência por menos movimento desliga tudo.

## Acessibilidade

Referência: WCAG 2.2 AA. Foco visível, alvos de 44 px na navegação, link para pular ao conteúdo, idioma marcado em cada trecho. `npm run a11y` verifica os dois fundos em tela larga e estreita; a verificação automática não substitui a leitura com teclado e leitor de tela.
