export type AccountContents = {
  /** The user's own handoffs; the example is counted apart, as it is on the Account tab. */
  activeHandoffs: number;
  archivedHandoffs: number;
  hasExample: boolean;
  activeShareLinks: number;
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function describeHandoffs({ activeHandoffs, archivedHandoffs }: AccountContents): string | null {
  if (activeHandoffs > 0 && archivedHandoffs > 0) {
    return `${activeHandoffs} active and ${archivedHandoffs} archived handoffs`;
  }
  if (activeHandoffs > 0) return plural(activeHandoffs, 'active handoff');
  if (archivedHandoffs > 0) return plural(archivedHandoffs, 'archived handoff');
  return null;
}

/** What deleting the account removes, one line each, for the confirm dialog. */
export function describeAccountLosses(contents: AccountContents): string[] {
  const own = describeHandoffs(contents);
  const losses: string[] = [];

  if (own) losses.push(contents.hasExample ? `${own}, plus the example` : own);
  else if (contents.hasExample) losses.push('The example handoff');

  if (contents.activeShareLinks > 0) losses.push(plural(contents.activeShareLinks, 'active share link'));
  return losses;
}
