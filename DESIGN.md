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

O código está em `src/arte/arte.js`. Um só fio percorre o site: **a resposta**. O elemento é uma metade de círculo feita de cinco faixas. A curva de uma metade termina onde começa a curva da outra.

- Linguagem: cada metade se dirige à outra e continua o que ela começou.
- Tecnologia: a linha entre as metades é o meio; o que passa por ela segue em outra posição e com outra cor.
- Design: deslocar e rearranjar as mesmas metades produz outras formas.

| Página | Arranjo |
| --- | --- |
| Início | Um par que passa de círculo a espiral e, em seguida, assume o arranjo de cada página |
| Laboratório | Dois diálogos lado a lado, com uma cor em comum |
| Pessoas | Pares diferentes, cada um com o seu encaixe |
| Projetos | Metades que retomam umas às outras em um percurso contínuo |
| Publicações | Falas e respostas em linhas |
| Recursos | As mesmas duas metades em várias combinações |

- A página de uma pessoa tem um par próprio: cores, inclinação e encaixe saem do nome, iguais em português e inglês.
- Seção nova: enquanto não tiver arranjo próprio, recebe um par tirado do título, e nada quebra. Para criar um arranjo, acrescente uma função em `arranjos`.
- O desenho inicial é gerado na compilação e aparece sem JavaScript.
- O fundo é transparente: a arte fica direto sobre a página, clara ou escura. Cor nova precisa aparecer bem nos dois.
- As mesmas seis cores em todo o site, na constante `CORES`.
- Nenhuma forma aparece cortada. Cada uma surge e some aos poucos, já inteira, antes de tocar a borda. Vale também para a arte parada, no celular e no computador.
- A arte é decorativa: a informação fica no texto.

## Crie sua arte

Página em que a pessoa digita o nome e baixa a espiral feita com as letras dele. O código está em `src/arte/nome.js`; a página, em `src/telas/Arte.astro`.

- As letras se alternam entre os dois braços da espiral. Cada uma acrescenta meia volta, define uma cor e muda a inclinação. Nome com menos de oito letras se repete.
- O mesmo nome gera sempre a mesma arte. Acentos e maiúsculas não mudam o desenho, só o nome escrito. Mudar `GRUPOS` ou o cálculo do giro muda as artes que as pessoas já baixaram.
- As cores são as de `CORES`. A imagem traz o nome, o endereço do site e a logo, sem alteração, em fundo claro ou escuro.
- Formatos: 1080 × 1080 e 1080 × 1920.
- O nome não sai do navegador: não vai para o endereço da página, não é guardado nem enviado.
- Fica fora do menu principal; o início e o rodapé levam a ela.

## Retratos

Quem tem foto aparece na abertura da própria página, à frente da espiral do site, que toma o lugar do par próprio. O formato quadrado e o fundo de duas metades cheias foram recusados. As cores são as do par da pessoa; a inclinação sai do nome.

- O rosto fica sempre inteiro, na frente da espiral. Os ombros seguem a curva da metade de baixo.
- A espiral balança de leve, sem girar por trás do rosto, e obedece ao botão de pausa. Ao chegar de outra página, a espiral se forma e a pessoa aparece em seguida.
- Quem ainda não tem foto continua com o par próprio.
- Arquivo quadrado, WebP com fundo transparente, até 800 px. O lado mede 1,4 vez a altura do rosto (do topo da cabeça ao queixo), com 13% de folga acima.
- O recorte não altera rosto, pele, cabelo nem roupa.

## Imagem de compartilhamento

Logo, nome e subtítulo à esquerda; a arte do início à direita, sobre fundo branco (1200 × 630). Uma por idioma, em `src/assets/compartilhar-<idioma>.png`. Se a logo, a arte ou o subtítulo mudar, `npm run compartilhar` gera todas de novo.

## Movimento

`--rapido` (0,2 s) para estados e `--lento` (0,7 s) para o traçado das conexões. A arte se move devagar, para quando sai da tela e tem um botão de pausa, exigido pela WCAG 2.2.2. A preferência por menos movimento desliga tudo.

**Passagem entre páginas.** É o único momento de movimento marcante, e também parte da resposta: as metades da arte de uma página se reorganizam no arranjo da seguinte. As que faltam saem de dentro das que já estão na tela; as que sobram se recolhem nelas. O topo fica no lugar, o traço do menu desliza até a nova seção e o texto troca em menos de meio segundo, sem esperar a arte. Ao trocar de idioma, a arte segue de onde estava. Arranjo novo entra na passagem sozinho. Quem pausou a arte vê só a troca do texto. O resto do site não ganha animação de entrada.

## Acessibilidade

Referência: WCAG 2.2 AA. Foco visível, alvos de 44 px na navegação, link para pular ao conteúdo, idioma marcado em cada trecho. `npm run a11y` verifica os dois fundos em tela larga e estreita; a verificação automática não substitui a leitura com teclado e leitor de tela.
