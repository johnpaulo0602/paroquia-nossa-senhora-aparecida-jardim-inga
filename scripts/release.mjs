#!/usr/bin/env node
/**
 * Calcula a próxima versão e escreve as notas de release (usado por .github/workflows/release.yml).
 *
 *   node scripts/release.mjs --channel rc|final [--sha <commit>] [--notes <arquivo>]
 *
 * - A versão parte da última tag final (vX.Y.Z) e sobe conforme os Conventional Commits desde
 *   ela: `feat!`/`BREAKING CHANGE` → major, `feat` → minor, qualquer outro → patch.
 * - Se o package.json já tiver uma versão maior (bump manual do GITFLOW.md), ela vence.
 * - Sem nenhuma tag ainda, a primeira versão é a do package.json.
 * - Canal `rc` gera vX.Y.Z-rc.N (N = próximo número livre); canal `final`, vX.Y.Z.
 * - Pula (skip=true) quando o commit já tem tag do canal ou não há commits novos.
 *
 * Saídas em $GITHUB_OUTPUT (ou no stdout): skip, version, tag, previous_tag, prerelease.
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

const { values: args } = parseArgs({
  options: { channel: { type: 'string' }, sha: { type: 'string' }, notes: { type: 'string' } },
})
const fail = (message) => {
  console.error(message)
  process.exit(2)
}
const channel = args.channel
if (!['rc', 'final'].includes(channel)) {
  fail('Uso: node scripts/release.mjs --channel rc|final [--sha <commit>] [--notes <arquivo>]')
}
// Só um hash ou HEAD: nada que o git possa ler como opção (ex.: --output=...).
const sha = args.sha || 'HEAD'
if (!/^([0-9a-f]{7,40}|HEAD)$/i.test(sha)) fail(`--sha inválido: ${sha}`)
// Só um nome de arquivo no diretório atual, sem caminho.
const notesFile = args.notes || 'release-notes.md'
if (!/^[\w.-]+\.md$/.test(notesFile)) fail(`--notes deve ser um nome de arquivo .md: ${notesFile}`)

// Caminho fixo do git, em vez de procurá-lo no PATH (/usr/bin/git no Linux e no macOS).
const GIT = '/usr/bin/git'
const git = (...a) => execFileSync(GIT, a, { encoding: 'utf8' }).trim()
const lines = (s) => s.split('\n').filter(Boolean)

const FINAL = /^v(\d+)\.(\d+)\.(\d+)$/
const parse = (v) => v.replace(/^v/, '').split('-')[0].split('.').map(Number)
const compare = (a, b) => {
  const [x, y] = [parse(a), parse(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

const output = (data) => {
  const text = Object.entries(data)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n')
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${text}\n`)
  console.log(text)
}

const commitSha = git('rev-parse', `${sha}^{commit}`)
const allTags = lines(git('tag', '--list', 'v*'))
const finalTags = allTags.filter((t) => FINAL.test(t)).sort(compare)
const tagsHere = lines(git('tag', '--points-at', commitSha))

// O commit já foi publicado neste canal (ou já é uma versão final).
if (
  tagsHere.some((t) => FINAL.test(t)) ||
  (channel === 'rc' && tagsHere.some((t) => /-rc\.\d+$/.test(t)))
) {
  console.log(`[release] ${commitSha} já tem a tag ${tagsHere.join(', ')}: nada a fazer.`)
  output({ skip: true })
  process.exit(0)
}

const previousTag = finalTags.at(-1) || ''
const range = previousTag ? `${previousTag}..${commitSha}` : commitSha

// Commits desde a última versão final, sem merges e sem o commit de versão.
const SEP = '\u001e'
const commits = git('log', '--no-merges', `--format=%H%x1f%s%x1f%b${SEP}`, range)
  .split(SEP)
  .map((c) => c.trim())
  .filter(Boolean)
  .map((c) => {
    const [hash, subject, body = ''] = c.split('\u001f')
    const m = subject.match(/^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/)
    return {
      hash,
      subject,
      type: m ? m[1].toLowerCase() : 'other',
      scope: m?.[2] || '',
      breaking: Boolean(m?.[3]) || /^BREAKING[ -]CHANGE:/m.test(body),
      description: m ? m[4] : subject,
    }
  })
  .filter((c) => !(c.type === 'chore' && c.scope === 'release'))

if (previousTag && commits.length === 0) {
  console.log(`[release] Nenhum commit novo desde ${previousTag}: nada a fazer.`)
  output({ skip: true })
  process.exit(0)
}

// Lido do próprio commit: no workflow o checkout pode ser de outra branch.
const pkgVersion = JSON.parse(git('show', `${commitSha}:package.json`)).version
let version
if (!previousTag) {
  version = pkgVersion
} else {
  const [major, minor, patch] = parse(previousTag)
  if (commits.some((c) => c.breaking)) version = `${major + 1}.0.0`
  else if (commits.some((c) => c.type === 'feat')) version = `${major}.${minor + 1}.0`
  else version = `${major}.${minor}.${patch + 1}`
  if (compare(pkgVersion, version) > 0) version = pkgVersion
}

let tag = `v${version}`
if (allTags.includes(tag)) {
  console.error(
    `[release] A tag ${tag} já existe em outro commit. Ajuste a versão do package.json.`,
  )
  process.exit(1)
}
if (channel === 'rc') {
  const used = allTags
    .map((t) => t.match(new RegExp(`^v${version.replaceAll('.', '\\.')}-rc\\.(\\d+)$`)))
    .filter(Boolean)
    .map((m) => Number(m[1]))
  tag = `v${version}-rc.${Math.max(0, ...used) + 1}`
}

// ---- Notas de release, no modelo do GITFLOW.md ----
const repo = process.env.GITHUB_REPOSITORY
const today = new Date().toISOString().slice(0, 10)
const item = (c) => {
  const text = c.description.charAt(0).toUpperCase() + c.description.slice(1)
  const scope = c.scope ? `**${c.scope}:** ` : ''
  return `- ${scope}${text}${/\(#\d+\)$/.test(text) ? '' : ` (${c.hash.slice(0, 7)})`}`
}
const sections = [
  ['⚠️ Mudanças que quebram compatibilidade', commits.filter((c) => c.breaking)],
  ['Novidades', commits.filter((c) => c.type === 'feat' && !c.breaking)],
  ['Correções', commits.filter((c) => c.type === 'fix' && !c.breaking)],
  [
    'Melhorias internas',
    commits.filter((c) => ['perf', 'refactor'].includes(c.type) && !c.breaking),
  ],
  ['Visual', commits.filter((c) => ['ui', 'style'].includes(c.type) && !c.breaking)],
  ['Documentação', commits.filter((c) => c.type === 'docs' && !c.breaking)],
]
const listed = new Set(sections.flatMap(([, list]) => list))
const maintenance = commits.filter((c) => !listed.has(c))

const migrations = lines(
  git(
    'diff',
    '--name-only',
    '--diff-filter=A',
    previousTag || git('rev-list', '--max-parents=0', commitSha).split('\n')[0],
    commitSha,
    '--',
    'src/migrations',
  ),
).filter((f) => f.endsWith('.ts') && !f.endsWith('/index.ts'))

let notes = `## ${tag} — ${today}\n\n`
if (channel === 'rc') {
  notes += `> Release candidate publicada a partir de \`homolog\`. Valide no preview de homologação antes de levar para \`main\`.\n\n`
}
for (const [title, list] of sections) {
  if (list.length) notes += `### ${title}\n${list.map(item).join('\n')}\n\n`
}
if (maintenance.length) {
  notes += `### Manutenção interna\n${maintenance.map(item).join('\n')}\n\n`
}
notes += `### Para quem cuida do deploy\n`
notes += migrations.length
  ? `${migrations.map((m) => `- Migração \`${m.replace('src/migrations/', '')}\`: revise se apaga dados antes do deploy.`).join('\n')}\n\n`
  : `- Nenhuma migração nova.\n\n`
if (repo && previousTag) {
  notes += `**Comparação:** https://github.com/${repo}/compare/${previousTag}...${tag}\n`
}
writeFileSync(path.join(process.cwd(), path.basename(notesFile)), notes)

output({ skip: false, version, tag, previous_tag: previousTag, prerelease: channel === 'rc' })
