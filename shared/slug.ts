export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function uniqueSlug(base: string, existing: Set<string>): string {
  const root = slugify(base) || 'item';
  if (!existing.has(root)) {
    existing.add(root);
    return root;
  }
  let i = 2;
  while (existing.has(`${root}-${i}`)) i++;
  const next = `${root}-${i}`;
  existing.add(next);
  return next;
}
