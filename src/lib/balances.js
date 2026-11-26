export function getBalances(group) {
	return group.members.map((member) => {
		const paid = group.expenses.reduce(
			(sum, e) => sum + (e.payer === member.id ? e.amount : 0),
			0,
		);
		const share = group.expenses.reduce(
			(sum, e) => sum + (e.shares[member.id] || 0),
			0,
		);
		const sent = (group.payments || []).reduce(
			(sum, p) => sum + (p.from === member.id ? p.amount : 0),
			0,
		);
		const received = (group.payments || []).reduce(
			(sum, p) => sum + (p.to === member.id ? p.amount : 0),
			0,
		);
		return {
			...member,
			paid,
			share,
			sent,
			received,
			net: paid - share + sent - received,
		};
	});
}
// A settlement component with k nonzero members needs at least k-1 edges.
// Maximize disjoint zero-sum components to attain the global minimum n-components.
// At most 10 members: subset partition search is bounded by O(3^n).
export function settle(balances) {
	const active = balances.filter((b) => b.net !== 0);
	const size = 1 << active.length;
	const sums = Array(size).fill(0);
	for (let mask = 1; mask < size; mask++) {
		const bit = mask & -mask;
		sums[mask] = sums[mask ^ bit] + active[Math.log2(bit)].net;
	}
	const memo = new Map([[0, []]]);
	function partition(mask) {
		if (memo.has(mask)) return memo.get(mask);
		let best = [mask];
		const first = mask & -mask;
		for (
			let subset = (mask - 1) & mask;
			subset;
			subset = (subset - 1) & mask
		) {
			if (!(subset & first) || sums[subset] !== 0) continue;
			const candidate = [subset, ...partition(mask ^ subset)];
			if (candidate.length > best.length) best = candidate;
		}
		memo.set(mask, best);
		return best;
	}
	const payments = [];
	for (const mask of partition(size - 1)) {
		const members = active
			.filter((_, i) => mask & (1 << i))
			.map((b) => ({ ...b }));
		const debtors = members.filter((b) => b.net < 0);
		const creditors = members.filter((b) => b.net > 0);
		let i = 0,
			j = 0;
		while (i < debtors.length && j < creditors.length) {
			const amount = Math.min(-debtors[i].net, creditors[j].net);
			payments.push({ from: debtors[i].id, to: creditors[j].id, amount });
			debtors[i].net += amount;
			creditors[j].net -= amount;
			if (debtors[i].net === 0) i++;
			if (creditors[j].net === 0) j++;
		}
	}
	return payments;
}
