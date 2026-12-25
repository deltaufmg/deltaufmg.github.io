#!/bin/sh
# Restaura a taste-skill no início da sessão, na versão registrada em skills-lock.json.
# Ela tem 122 MB e por isso não fica guardada no repositório.
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[ -f skills-lock.json ] || exit 0
[ -f .claude/skills/design-taste-frontend/SKILL.md ] && [ -f .claude/skills/taste-copywriting/SKILL.md ] && exit 0
npx --yes skills@1.12.2 install --frozen-lockfile --no-telemetry </dev/null >/dev/null 2>&1 \
  || echo "A taste-skill não foi restaurada nesta sessão; o restante funciona normalmente."
exit 0
