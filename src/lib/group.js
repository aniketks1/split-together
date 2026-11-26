export const emptyGroup = () => ({ members: [], expenses: [] });
export function addMember(group, rawName) {
	const name = rawName.trim();
	if (!name) throw new Error("Enter a member name.");
	if (
		group.members.some(
			(member) => member.name.toLowerCase() === name.toLowerCase(),
		)
	)
		throw new Error("This person is already in the group.");
	if (group.members.length >= 10)
		throw new Error("A group can have up to 10 members.");
	return {
		...group,
		members: [...group.members, { id: crypto.randomUUID(), name }],
	};
}
export function removeMember(group, id) {
	if ((group.payments || []).some((p) => p.from === id || p.to === id))
		throw new Error(
			"Undo this member’s recorded payments before removing them.",
		);
	if (
		group.expenses.some(
			(expense) =>
				expense.payer === id || Object.hasOwn(expense.shares, id),
		)
	)
		throw new Error("Delete this member’s expenses before removing them.");
	if (
		(group.expenses.length || group.payments?.length) &&
		group.members.length <= 2
	)
		throw new Error(
			"Keep at least two members while the group has expenses.",
		);
	return {
		...group,
		members: group.members.filter((member) => member.id !== id),
	};
}
