# Orientações para o Claude

Site do delta em Astro, estático, para GitHub Pages. O usuário administra o site por conversa e não edita código. Critério principal: ser fácil de atualizar.

- Conteúdo em `conteudo/` (ver CONTENT.md); visual em DESIGN.md. Conteúdo novo não altera `src/`.
- Trabalhe em branch e abra pull request; publicar exige aprovação do usuário. A branch `main` publica sozinha.
- Rode `npm run teste` e `npm run a11y` antes de propor mudanças. Informe o que foi testado.
- Não invente pessoas, publicações, datas ou parcerias. Campo sem fonte fica vazio.
- Confira nomes de autores importados: bases como OpenAlex costumam cortar "Júnior" ou tirar o acento. A importação já corrige os acentos de quem tem ficha em `conteudo/pessoas/`.
- Escreva "delta" em minúsculas, nunca "DELTA Lab". Português brasileiro e inglês sempre juntos.
- Código e nomes de arquivos em português. Sem dependências novas sem necessidade.
- Nada de credenciais, documentos internos ou dados pessoais no repositório.

## Decisões de arquitetura

- Uma única rota (`src/pages/[...rota].astro`) gera todas as páginas em todos os idiomas a partir de `conteudo/textos/*.yaml`.
- Pessoas e publicações se ligam pelo nome (`variantes` cobre outras grafias).
- `SITE_URL` e `BASE_PATH` vêm do GitHub Pages; use sempre `endereco()` para links internos.
- Importações automáticas entram por pull request, nunca direto no site.

## Impeccable

Skill de design instalada a pedido do usuário, em `.claude/skills/impeccable`. O contexto que ela lê está em PRODUCT.md.

- O DESIGN.md aprovado e o CONTENT.md prevalecem sobre qualquer orientação dela.
- Os achados automáticos são sugestões. Se contrariarem o DESIGN.md, mantenha o DESIGN.md e avise.
