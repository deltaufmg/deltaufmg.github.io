# Orientações para o Claude

Site do delta em Astro, estático, para GitHub Pages. O usuário administra o site por conversa e não edita código. Critério principal: ser fácil de atualizar.

- Conteúdo em `conteudo/` (ver CONTENT.md); visual em DESIGN.md. Conteúdo novo não altera `src/`.
- Trabalhe em branch e abra pull request; publicar exige aprovação do usuário. A branch `main` publica sozinha.
- Rode `npm run teste` e `npm run a11y` antes de propor mudanças. Informe o que foi testado.
- Não invente pessoas, publicações, datas ou parcerias. Campo sem fonte fica vazio.
- Confira nomes de autores importados: bases como OpenAlex costumam cortar "Junior".
- Escreva "delta" em minúsculas, nunca "DELTA Lab". Português brasileiro e inglês sempre juntos.
- Código e nomes de arquivos em português. Sem dependências novas sem necessidade.
- Nada de credenciais, documentos internos ou dados pessoais no repositório.

## Decisões de arquitetura

- Uma única rota (`src/pages/[...rota].astro`) gera todas as páginas em todos os idiomas a partir de `conteudo/textos/*.yaml`.
- Pessoas e publicações se ligam pelo nome (`variantes` cobre outras grafias).
- `SITE_URL` e `BASE_PATH` vêm do GitHub Pages; use sempre `endereco()` para links internos.
- Importações automáticas entram por pull request, nunca direto no site.

## Skills de design

Instaladas a pedido do usuário: Impeccable, taste-skill (`design-taste-frontend` e `taste-copywriting`) e `frontend-design`.

- O DESIGN.md aprovado e o CONTENT.md prevalecem sobre qualquer orientação dessas skills.
- Para trabalho de design no site, use o Impeccable. As outras duas só quando o usuário as citar: elas partem de um visual novo.
- Não aplique ao site: mínimo de oito seções, escolha de um dos oito estilos da `frontend-design`, retirada das linhas finas, textos só em inglês ou alemão.
- Os achados automáticos do Impeccable são sugestões. Se contrariarem o DESIGN.md, mantenha o DESIGN.md e avise.
- A taste-skill (122 MB) não fica no repositório. `.claude/restaurar-skills.sh` a baixa no início da sessão, na versão de `skills-lock.json`.
