import { useState } from "react";
import { deleteExpense, money } from "../lib/expenses";
export default function ExpenseList({ group, onChange }) {
	const [filter, setFilter] = useState("");
	const activeFilter = group.members.some((m) => m.id === filter)
		? filter
		: "";
	const name = (id) => group.members.find((m) => m.id === id)?.name;
	const expenses = group.expenses.filter(
		(e) =>
			!activeFilter ||
			e.payer === activeFilter ||
			Object.hasOwn(e.shares, activeFilter),
	);
	return (
		<section className="panel" aria-labelledby="expenses-title">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 id="expenses-title" className="text-lg font-semibold">
					Expenses{" "}
					<span className="muted ml-1 text-sm font-normal">
						{group.expenses.length}
					</span>
				</h2>
				{group.members.length > 0 && (
					<select
						className="field w-auto! max-w-full"
						aria-label="Filter expenses by member"
						value={activeFilter}
						onChange={(e) => setFilter(e.target.value)}
					>
						<option value="">Everyone</option>
						{group.members.map((m) => (
							<option value={m.id} key={m.id}>
								{m.name}
							</option>
						))}
					</select>
				)}
			</div>
			{!expenses.length ? (
				<div className="py-10 text-center">
					<p className="font-medium">
						{group.expenses.length
							? "No expenses for this person"
							: "A fresh start"}
					</p>
					<p className="muted mx-auto mt-2 max-w-xs text-sm leading-6">
						{group.expenses.length
							? "Choose another member to see their expenses."
							: "Your shared expenses will appear here, newest first."}
					</p>
				</div>
			) : (
				<ul className="mt-4 divide-y divide-(--line)">
					{expenses.map((e) => (
						<li key={e.id} className="py-4">
							<div className="flex items-start justify-between gap-3">
								<div className="min-w-0">
									<h3 className="wrap-break-word font-medium">
										{e.title}
									</h3>
									<p className="muted mt-1 wrap-break-word text-xs">
										Paid by {name(e.payer)}
									</p>
								</div>
								<span className="shrink-0 font-semibold tabular-nums">
									{money(e.amount)}
								</span>
							</div>
							<div className="mt-3 flex items-end justify-between gap-3">
								<p className="muted wrap-break-word text-xs leading-5">
									{e.splitMode === "exact"
										? "Exact amounts"
										: e.splitMode === "percentage"
											? "Percentage split"
											: "Equal split"}
									:{" "}
									{Object.entries(e.shares)
										.map(
											([id, share]) =>
												`${name(id)} ${money(share)}`,
										)
										.join(", ")}
								</p>
								<button
									className="shrink-0 rounded px-2 py-2 text-xs text-(--muted) hover:text-red-600"
									aria-label={`Delete ${e.title}`}
									onClick={() =>
										onChange(deleteExpense(group, e.id))
									}
								>
									Delete
								</button>
							</div>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
