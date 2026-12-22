// Copy for the phone review's "review on a computer" card (Figma `04 —
// Handoff`, "Phone triage — 0 · What needs you (counts add up)"). The card
// counts everything a phone can't review, values and responsive rules, so
// the gaps in "Needs you" plus this card equal the "N findings to review"
// line above them.

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export type ComputerReviewCopy = { title: string; body: string };

export function computerReviewCopy(valuesLeft: number, responsiveLeft: number, isDone: boolean): ComputerReviewCopy | null {
  const total = valuesLeft + responsiveLeft;
  if (total === 0) return null;

  const values = plural(valuesLeft, 'value', 'values');
  const rules = plural(responsiveLeft, 'responsive rule', 'responsive rules');
  const what = valuesLeft === 0 ? rules : responsiveLeft === 0 ? values : `${total}`;
  const breakdown = valuesLeft > 0 && responsiveLeft > 0 ? `${values} and ${rules}. ` : '';

  if (isDone) {
    return {
      title: `${what} still to review`,
      body: `${breakdown}They stay marked as not decided on the share link until you confirm them.`,
    };
  }

  const subject = breakdown ? 'them' : valuesLeft > 0 ? 'values' : 'responsive rules';
  return {
    title: `${what} to review on a computer`,
    body: `${breakdown}Confirming ${subject} is easier with the screen beside you.`,
  };
}
