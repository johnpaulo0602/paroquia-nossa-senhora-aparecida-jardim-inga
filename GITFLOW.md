# Fluxo de trabalho no Git

Como uma mudança sai da máquina de quem desenvolve e chega ao site da paróquia. Todo desenvolvimento acontece em uma branch própria, passa por homologação e só então vai para produção, com tag, release e notas de versão.

```mermaid
gitGraph
  commit id: "v1.0.0" tag: "v1.0.0"
  branch homolog
  checkout homolog
  branch feat/agenda
  checkout feat/agenda
  commit id: "feat(agenda): ..."
  checkout homolog
  merge feat/agenda id: "PR #12"
  branch fix/rodape
  checkout fix/rodape
  commit id: "fix(rodape): ..."
  checkout homolog
  merge fix/rodape id: "PR #13"
  commit id: "chore(release): v1.1.0"
  checkout main
  merge homolog id: "PR #14" tag: "v1.1.0"
```

## Branches

| Branch | Papel | Ambiente | Quem escreve nela |
| --- | --- | --- | --- |
| `main` | Produção. Cada merge vira deploy de produção e aplica as migrações no banco `production` | Vercel production + Neon `production` | Só PRs vindos de `homolog` (ou `hotfix/*`) |
| `homolog` | Homologação. Junta as mudanças validadas que vão na próxima versão | Vercel preview + Neon `homolog` | Só PRs vindos das branches de trabalho |
| `feat/*`, `fix/*`, `chore/*`, `docs/*`, `refactor/*`, `test/*` | Uma branch por tarefa, criada a partir de `homolog` | Preview da Vercel **com o banco de produção** (ver abaixo) | Quem desenvolve |
| `hotfix/*` | Correção urgente em produção, criada a partir de `main` | Idem | Quem desenvolve |

`main` e `homolog` são permanentes: nenhuma das duas é apagada, e ninguém faz commit direto nelas, exceto o commit de versão descrito em [Gerar a versão](#3-gerar-a-versão).

Nomes das branches de trabalho: prefixo do tipo e um resumo curto em kebab-case, em português. Exemplos: `feat/historia-paroquia`, `fix/menu-mobile`, `docs/gitflow`.

> [!WARNING]
> O preview da Vercel de uma branch que não seja `main` nem `homolog` usa o **banco de produção** e não roda migrações (`scripts/ci.mjs`). Uma branch que muda o schema do Payload quebra no próprio preview, e isso é esperado: valide mudanças de schema depois do merge em `homolog`, nunca forçando migração a partir da branch de trabalho.

## Commits

Mensagens no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), como já está no histórico:

```
<tipo>(<escopo opcional>): <resumo no imperativo>
```

| Tipo | Uso | Efeito na versão |
| --- | --- | --- |
| `feat` | Funcionalidade nova para quem visita o site ou usa o painel | minor |
| `fix` | Correção de bug | patch |
| `perf`, `refactor` | Melhoria interna sem mudar comportamento | patch |
| `docs`, `test`, `chore`, `ci`, `style`, `ui` | Documentação, testes, manutenção, visual | patch (ou nenhum, se for só isso) |
| `feat!` / `BREAKING CHANGE:` no corpo | Quebra algo existente (URL pública removida, campo do CMS apagado com dados) | major |

Escopos usados no projeto: `cms`, `brand`, `home`, `media`, `forms`, `db`, `agents`, `readme`, `editorial`.

## 1. Desenvolver em uma branch

```bash
git checkout homolog
git pull
git checkout -b feat/minha-mudanca
# ...commits...
git push -u origin feat/minha-mudanca
```

Se a mudança altera o schema do Payload, crie a migração na própria branch, com o `.env` apontando para o Neon `homolog` (nunca para `production`):

```bash
neon checkout homolog
npm run payload -- migrate:create nome-da-migracao
npm run payload -- migrate
```

Antes de abrir o PR, rode a verificação local:

```bash
npm run generate:types
npx tsc --noEmit
npm run lint
npm run test:int     # com o .env no banco local ou no homolog, nunca em produção
npm run build
```

Se `homolog` andou enquanto você trabalhava, traga as mudanças com `git rebase origin/homolog` (ou `git merge origin/homolog`) e resolva os conflitos na sua branch.

## 2. PR para `homolog`

```bash
gh pr create --base homolog --title "feat(agenda): filtro por comunidade" --body-file -
```

Corpo do PR:

```markdown
## O que muda
- ...

## Como testar
- ...

## Migrações
- [ ] Não há
- [ ] `src/migrations/<arquivo>`: o que faz e se apaga dados

## Checklist
- [ ] tsc, lint, test:int e build passam
- [ ] Prints antes/depois (se mexe no visual)
```

- **Merge:** *Squash and merge*. O título do PR vira o commit em `homolog`, então ele precisa seguir o padrão de commits.
- Depois do merge, a Vercel publica o preview de `homolog` e aplica as migrações no Neon `homolog`. Valide ali: páginas afetadas, painel `/admin`, formulários e celebrações.
- Apague a branch de trabalho depois do merge.

## 3. Release candidate (automático)

Cada deploy de preview de `homolog` que termina com sucesso na Vercel gera uma **release candidate**: tag `vX.Y.Z-rc.N` e uma pré-release no GitHub com as notas em português (`.github/workflows/release.yml`). É ela que a equipe valida no preview de homologação.

A versão é calculada pelo [SemVer](https://semver.org/lang/pt-BR/) a partir dos tipos de commit desde a última tag final (`scripts/release.mjs`):

- Algum `feat!` ou `BREAKING CHANGE` → major (`v2.0.0`)
- Algum `feat` → minor (`v1.3.0`)
- Só `fix`, `docs`, `chore` etc. → patch (`v1.2.1`)

Novos PRs em `homolog` antes da release geram `-rc.2`, `-rc.3`… da mesma versão (ou de uma maior, se entrar um `feat`).

Para forçar outro número, suba a versão do `package.json` em `homolog`: se ela for maior que a calculada, vence. É o único commit direto permitido nessa branch.

```bash
npm version major --no-git-tag-version
git commit -am "chore(release): v2.0.0"
git push
```

## 4. PR de `homolog` para `main`

```bash
gh pr create --base main --head homolog --title "release: v1.3.0" --body-file -
```

Use a versão da última release candidate no título. Corpo do PR: as notas dessa RC (ver [Release notes](#release-notes)), mais a validação feita:

```markdown
## Validação em homologação
- [ ] Preview de `homolog` conferido nas páginas afetadas
- [ ] Migrações aplicadas no Neon `homolog` sem erro
- [ ] Painel `/admin` testado com um usuário editor
- [ ] Nenhum conteúdo de demonstração ou placeholder novo em página pública
```

- **Merge:** *Create a merge commit*. **Não** use squash nem rebase aqui: com squash, `main` e `homolog` passam a ter históricos diferentes e o próximo PR de release traz conflitos e commits repetidos.
- O merge dispara o deploy de produção, que roda `payload migrate` no banco `production`. Acompanhe o build na Vercel até o fim.

## 5. Tag, release e notas (automático)

Quando o deploy de produção de `main` termina com sucesso na Vercel, o workflow `Release`:

1. cria a tag anotada `vX.Y.Z` no commit de produção;
2. publica a release no GitHub, marcada como *latest*, com as notas geradas pelo modelo abaixo;
3. faz o fast-forward de `homolog` para `main`, para o commit de merge existir nas duas.

Revise as notas na página da release e edite o texto para a equipe da paróquia (os commits estão em inglês e técnicos).

Se o fast-forward não for possível (PRs novos em `homolog` ou proteção da branch), o resumo da execução avisa; faça à mão:

```bash
git checkout homolog
git merge origin/main      # ou --ff-only, se não houver PRs novos
git push
```

Se o workflow não disparar (deploy refeito fora do Git, por exemplo), rode-o à mão em *Actions → Release → Run workflow*, escolhendo a branch `main` (final) ou `homolog` (RC).

### Release notes

Escritas em português, para a equipe da paróquia entender o que mudou no site e no painel. Um item por mudança visível, sem jargão. Modelo:

```markdown
## v1.3.0 — 2026-12-10

### Novidades
- A agenda agora pode ser filtrada por comunidade. (#21)

### Correções
- O menu do celular fecha ao tocar fora dele. (#22)

### No painel (CMS)
- Novo campo "Comunidade" nos eventos. Eventos antigos ficam sem comunidade até alguém preencher.

### Para quem cuida do deploy
- Migração `20261208_add_event_community`: adiciona a coluna `community_id` em `events`. Não apaga dados.
- Nova variável de ambiente: nenhuma.

**Comparação:** https://github.com/johnpaulo0602/paroquia-nossa-senhora-aparecida-jardim-inga/compare/v1.2.0...v1.3.0
```

Omita as seções vazias. Mudanças só internas (`chore`, `test`, `refactor`) podem ser resumidas em uma linha "Manutenção interna" ou omitidas.

## Hotfix

Para um erro em produção que não pode esperar o próximo ciclo:

```bash
git checkout main && git pull
git checkout -b hotfix/formulario-contato
# ...correção...
gh pr create --base main --title "fix(forms): ..." 
```

1. PR de `hotfix/*` para `main`, com *Squash and merge*. Se o hotfix tem migração, teste-a antes no Neon `homolog`.
2. O deploy de produção do hotfix gera a tag e a release patch automaticamente, como no passo 5.
3. Leve a correção para `homolog`: `git checkout homolog && git merge origin/main && git push`. Aqui um merge comum, porque `homolog` pode ter mudanças que ainda não foram para `main`.

## Verificações automáticas (GitHub Actions)

| Workflow | Quando roda | O que faz | Bloqueia? |
| --- | --- | --- | --- |
| `Lint` | PR e push em `homolog`/`main` | ESLint, `tsc --noEmit`, confere se `payload-types.ts` e o importMap estão atualizados | Sim |
| `Testes` | PR e push em `homolog`/`main` | Vitest e Playwright num Postgres descartável com o seed, e `next build` | Sim |
| `Título do PR` | PR aberto ou editado | Título no padrão Conventional Commits (vira o commit do squash) | Sim |
| `Segurança` | PR, push e toda segunda | Trivy (dependências, segredos, Dockerfile), SonarQube Cloud com a cobertura dos testes de integração (`npm run test:coverage`) e revisão de dependências do PR | Não |
| `Release` | Deploy da Vercel concluído | Tags e releases, ver passos 3 e 5 | — |
| Dependabot | Semanal (npm) e mensal (actions, Docker) | PRs de atualização para `homolog` | — |

Os testes nunca usam o Neon: cada job sobe o próprio Postgres.

## Proteção das branches (GitHub)

Recomendado em Settings → Branches para `main` e `homolog`:

- Exigir pull request antes do merge; bloquear push direto e force push.
- Exigir os checks `ESLint`, `TypeScript e tipos do Payload`, `Integração (Vitest)`, `End-to-end (Playwright)`, `Build (next build)` e `Conventional Commits`.
- Em `homolog`, permitir que `github-actions` faça push (bypass), para o workflow `Release` sincronizá-la com `main`.
- Não permitir apagar a branch.
- Em `main`, permitir só *merge commit*; em `homolog`, *squash*. Se a proteção impedir o commit de versão direto em `homolog`, faça-o por um PR curto de `release/vX.Y.Z` para `homolog`.

## Resumo

| Etapa | De → para | Merge | Resultado |
| --- | --- | --- | --- |
| Desenvolvimento | `homolog` → `feat/*` | — | Branch de trabalho |
| Homologação | `feat/*` → `homolog` | Squash | Preview + migração no Neon `homolog` |
| Release candidate | deploy de `homolog` | — | Tag `vX.Y.Z-rc.N` e pré-release (automático) |
| Produção | `homolog` → `main` | Merge commit | Deploy + migração em `production` |
| Publicação | deploy de `main` | — | Tag `vX.Y.Z`, release e notas no GitHub (automático) |
| Sincronia | `main` → `homolog` | Fast-forward | As duas branches iguais (automático) |
