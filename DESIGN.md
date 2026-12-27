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

As cores `--logo-*` são só para desenho, nunca para texto. O azul de `--acento` marca links de ação e títulos de livros. Nomes de pessoas, contagens e outros links em listas de dados usam a classe `discreto`: cor do texto, com sublinhado. O site segue a preferência do sistema até que a pessoa escolha um fundo.

## Tipografia

Albert Sans, servida pelo próprio site. Títulos em peso 300, texto em 400, rótulos em 500. Os tamanhos (`--t-*`) são fluidos.

O menu e os títulos das páginas ficam em minúsculas, como o nome delta, em todos os idiomas. Mantêm a grafia própria: nomes de pessoas, siglas e títulos de projetos, publicações e recursos. Títulos de seção e textos corridos seguem a grafia comum. As minúsculas estão no texto, não no CSS, para não alterar siglas e nomes.

## Grade e espaço

Largura máxima de 77,5rem. Duas colunas na proporção 4:8 a partir de 860–900 px; uma coluna abaixo disso. Espaços em `--e1` a `--e6`.

## Componentes

- `Cena`: abertura de todas as páginas, com texto e arte lado a lado.
- `Bloco`: seção com título à esquerda; em tela larga, o título acompanha a leitura.
- `Rodape`: logo, instituição, seções do site, contato e redes, na mesma grade das páginas.
- `Itens` e `Publicacoes`: listas.
- `Conexoes`: seção Explore por tema, só na página Laboratório; abre com um tema escolhido e diz em uma frase o que está à mostra; as linhas usam as cores da logo e só aparecem para o tema escolhido.
- `Externo`: link para outro site, com seta e aviso para leitores de tela.

## Arte

O código está em `src/arte/arte.js`. Um só fio percorre o site: **a resposta, em três cantos**. O elemento é um canto de triângulo feito de cinco faixas. Três cantos iguais formam um triângulo de lados arqueados e vértices curvos, na família das curvas da logo. Nenhum canto representa uma área do laboratório.

- Linguagem: cada canto continua o que o anterior começou.
- Tecnologia: a linha entre os cantos é o meio; o que passa por ela segue em outra posição.
- Design: deslocar e rearranjar os mesmos cantos produz triângulos, espirais, ondas e percursos.

Quando os três cantos se afastam por um número inteiro de faixas, as curvas se reencontram em espiral. O triângulo gira em passos de um terço de volta e sempre termina com um vértice para cima. Círculos não voltam às artes.

| Página | Arranjo |
| --- | --- |
| Início | Um triângulo que se abre em espiral e, em seguida, assume o arranjo de cada página |
| Laboratório | Dois triângulos em diálogo, um para cada lado |
| Pessoas | Triângulos diferentes, cada um com o seu encaixe |
| Projetos | Cantos que retomam uns aos outros em um percurso contínuo |
| Publicações | Falas e respostas em linhas |
| Recursos | Os mesmos três cantos em várias combinações |

- A página de uma pessoa tem um triângulo próprio: sentido da espiral e encaixe saem do nome, iguais em português e inglês.
- Seção nova: enquanto não tiver arranjo próprio, recebe um triângulo tirado do título, e nada quebra. Para criar um arranjo, acrescente uma função em `arranjos`.
- O desenho inicial é gerado na compilação e aparece sem JavaScript.
- O fundo é transparente: a arte fica direto sobre a página, clara ou escura. Cor nova precisa aparecer bem nos dois.
- Todo triângulo leva as três cores da logo, uma em cada canto, na ordem dela: azul em cima, violeta à direita e laranja à esquerda. Elas foram medidas no arquivo da logo e ficam na constante `CORES`. Nenhuma outra cor entra na arte. Quando o triângulo gira, as cores giram com ele.
- Nenhuma forma aparece cortada. Cada uma surge e some aos poucos, já inteira, antes de tocar a borda. Vale também para a arte parada, no celular e no computador.
- A arte é decorativa: a informação fica no texto.

## Retratos

Quem tem foto aparece na abertura da própria página, em um triângulo liso, com a espiral ao lado, de vértice para baixo. É a mesma conversa da arte do laboratório: uma forma responde à outra. Os dois levam as três cores da logo; no triângulo liso, cada canto tem uma. Foram recusados o quadrado, as metades de círculo e a espiral atrás do rosto.

- Nenhuma faixa passa por trás do rosto ou do cabelo. Os ombros seguem a base do triângulo.
- A espiral balança de leve e obedece ao botão de pausa; a pessoa não se move. Ao chegar de outra página, a espiral se forma e a pessoa aparece em seguida.
- Quem ainda não tem foto continua com o triângulo próprio.
- Arquivo quadrado, WebP com fundo transparente, até 800 px. O lado mede 1,4 vez a altura do rosto (do topo da cabeça ao queixo), com 13% de folga acima.
- O recorte não altera rosto, pele, cabelo nem roupa.

## Imagem de compartilhamento

Logo, nome e subtítulo à esquerda; a arte do início à direita, sobre fundo branco (1200 × 630). Uma por idioma, em `src/assets/compartilhar-<idioma>.png`. Se a logo, a arte ou o subtítulo mudar, `npm run compartilhar` gera todas de novo.

## Movimento

`--rapido` (0,2 s) para estados e `--lento` (0,7 s) para o traçado das conexões. A arte se move devagar, para quando sai da tela e tem um botão de pausa, exigido pela WCAG 2.2.2. A preferência por menos movimento desliga tudo.

**Passagem entre páginas.** É o único momento de movimento marcante, e também parte da resposta: os cantos da arte de uma página se reorganizam no arranjo da seguinte. Os que faltam saem de dentro dos que já estão na tela; os que sobram se recolhem neles. O topo fica no lugar, o traço do menu desliza até a nova seção e o texto troca em menos de meio segundo, sem esperar a arte. Ao trocar de idioma, a arte segue de onde estava. Arranjo novo entra na passagem sozinho. Quem pausou a arte vê só a troca do texto. O resto do site não ganha animação de entrada.

## Acessibilidade

Referência: WCAG 2.2 AA. Foco visível, alvos de 44 px na navegação, link para pular ao conteúdo, idioma marcado em cada trecho. `npm run a11y` verifica os dois fundos em tela larga e estreita; a verificação automática não substitui a leitura com teclado e leitor de tela.
