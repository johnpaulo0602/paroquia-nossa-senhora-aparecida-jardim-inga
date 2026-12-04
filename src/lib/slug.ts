/** URL-safe slug in Portuguese: accents dropped (não → nao), lower case, words joined by hyphens. */
export function slugifyPt(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
