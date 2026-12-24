# Site do delta

Site institucional do delta – Design, Educação Linguística e Tecnologias Digitais, laboratório de pesquisa da Faculdade de Letras da UFMG. Português e inglês, fundo claro e escuro, publicado no GitHub Pages.

## Quem mantém

O site é mantido pela equipe do delta. Só pessoas autorizadas pelo laboratório alteram o conteúdo, e toda mudança é revisada antes de ir ao ar. Sugestões e correções podem ser enviadas para gpdeltaufmg@gmail.com.

O desenvolvimento e a manutenção contam com o apoio do Claude, ferramenta de inteligência artificial da Anthropic, sob a supervisão da equipe.

## Conteúdo

Os textos e dados ficam em `conteudo/`, separados do código. As orientações para a equipe estão em [CONTENT.md](CONTENT.md).

## Como o site é organizado

| Pasta | O que contém |
| --- | --- |
| `conteudo/` | Pessoas, projetos, publicações, recursos, temas e textos das páginas |
| `src/arte/` | A arte generativa da abertura das páginas |
| `src/styles/tokens.css` | Cores, letras e espaços |
| `src/components/`, `src/telas/` | Peças e páginas |
| `scripts/` | Validação, importação por DOI, verificação de links e de acessibilidade |
| `.github/workflows/` | Automações |

## Comandos

Requer Node 22.23.4 ou mais recente. Instale com `npm ci`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o site localmente |
| `npm run teste` | Valida o conteúdo, compila e confere os links internos |
| `npm run a11y` | Verifica a acessibilidade (requer `npx playwright install chromium`) |
| `npm run importar -- 10.xxxx/yyyy` | Cria a ficha de uma publicação a partir do DOI |
| `npm run previa` | Gera uma cópia navegável em `dist-previa/` |

## Automações

- **Verificar:** roda em cada pull request.
- **Publicar:** roda a cada mudança na branch `main` e só publica se tudo passar.
- **Buscar novidades:** no dia 1º de cada mês, consulta ORCID e Zenodo e abre um pull request com as publicações novas.
- **Verificar links externos:** às segundas-feiras.

## Configuração do repositório (uma vez)

1. Settings → Pages → Source: **GitHub Actions**.
2. Settings → Actions → General → Workflow permissions: marcar **Allow GitHub Actions to create and approve pull requests**.
