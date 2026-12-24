export const connectionIdFor = (a, b) => [a, b].sort().join('~');

// What a deduction is drawn from: its from and to, and its and for a third
export const deductionInputs = (deduction) => [deduction.from, deduction.to, ...(deduction.and ? [deduction.and] : [])];

// The string a deduction's post-it hangs from while strings between its inputs join them all, else null.
// It prefers the one between from and to.
export const stringMaking = (deduction, connections) => {
  const inputs = deductionInputs(deduction);
  const strung = new Set(connections.map((c) => c.id));
  const between = inputs.flatMap((a, i) =>
    inputs.slice(i + 1).map((b) => ({ a, b, id: connectionIdFor(a, b) })).filter(({ id }) => strung.has(id))
  );
  const joined = new Set([inputs[0]]);
  let grew = true;
  while (grew) {
    grew = false;
    between.forEach(({ a, b }) => {
      if (joined.has(a) !== joined.has(b)) {
        joined.add(a);
        joined.add(b);
        grew = true;
      }
    });
  }
  return joined.size === inputs.length ? between[0].id : null;
};

// Strings that aren't between the inputs of a deduction on the board: cutting them takes no post-it off
export const looseStrings = (deductions, nodes, connections) => {
  const pinned = new Set(nodes.map((n) => n.id));
  const made = deductions.filter((d) => pinned.has(`deduction:${d.id}`)).map((d) => new Set(deductionInputs(d)));
  return connections.filter((c) => !made.some((inputs) => inputs.has(c.from) && inputs.has(c.to)));
};

// Whether tying this new string puts up a post-it that wasn't up before
export const makesDeduction = (deductions, connections, connection) => {
  const after = [...connections, connection];
  return deductions.some((d) => stringMaking(d, connections) === null && stringMaking(d, after) !== null);
};
