export function parseReactionTerm(term: string) {
  const coefficient = term.match(/^\d+/)?.[0] ?? '';
  return { formula: term.slice(coefficient.length), coefficient: Number(coefficient || 1) };
}

export function reactionAmounts(
  reactants: string[], products: string[], initial: Readonly<Record<string, number>>, progress: number,
) {
  const reactantTerms = reactants.map(parseReactionTerm);
  const productTerms = products.map(parseReactionTerm);
  const capacity = reactantTerms.map(({ formula, coefficient }) => (initial[formula] ?? 0) / coefficient);
  const maximum = Math.min(...capacity);
  const limiting = reactantTerms.filter((_, index) =>
    Math.abs(capacity[index] - maximum) <= Number.EPSILON * Math.max(1, maximum) * 8,
  ).map(term => term.formula);
  const extent = maximum * Math.min(1, Math.max(0, progress));
  return {
    maximum,
    extent,
    limiting,
    reactants: reactantTerms.map(term => {
      const start = initial[term.formula] ?? 0;
      const amount = start - term.coefficient * extent;
      return {
        ...term, start,
        amount: amount <= Number.EPSILON * start * 8 ? 0 : amount,
      };
    }),
    products: productTerms.map(term => ({ ...term, start: 0, amount: term.coefficient * extent })),
  };
}

export function mixReactionColor(from: string, to: string, progress: number) {
  const channel = (color: string, index: number) => parseInt(color.slice(index, index + 2), 16);
  const blend = [1, 3, 5].map(index => Math.round(channel(from, index) * (1 - progress) + channel(to, index) * progress));
  return 'rgb(' + blend.join(', ') + ')';
}