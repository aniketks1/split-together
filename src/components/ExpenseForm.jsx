import { useState } from "react";
import { addExpense, money } from "../lib/expenses";
export default function ExpenseForm({ group, onChange }) {
	const [title, setTitle] = useState("");
	const [amount, setAmount] = useState("");
	const [payer, setPayer] = useState("");
	const [excluded, setExcluded] = useState([]);
	const [splitMode, setSplitMode] = useState("equal");
	const [allocations, setAllocations] = useState({});
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const participants = group.members.filter((m) => !excluded.includes(m.id));
	const actualPayer = group.members.some((m) => m.id === payer)
		? payer
		: group.members[0]?.id || "";
	function submit(event) {
		event.preventDefault();
		setStatus("");
		try {
			onChange(
				addExpense(group, {
					title,
					amount,
					payer: actualPayer,
					splitMode,
					allocations,
					participants: participants.map((m) => m.id),
				}),
			);
			setStatus(`${title.trim()} added to the ledger.`);
			setTitle("");
			setAmount("");
			setAllocations({});
			setError("");
		} catch (error) {
			setError(error.message);
		}
	}
	return (
		<section className="panel" aria-labelledby="add-title">
			<h2 id="add-title" className="text-lg font-semibold">
				Add an expense
			</h2>
			<p className="muted mt-1 text-sm">
				One person pays. Everyone gets their share.
			</p>
			<form className="mt-5 space-y-4" onSubmit={submit} noValidate>
				<fieldset
					disabled={group.members.length < 2}
					className="space-y-4 disabled:opacity-50"
				>
					<div>
						<label htmlFor="expense-title" className="label">
							What was it for?
						</label>
						<input
							id="expense-title"
							className="field"
							placeholder="Dinner, a cab, the weekend shop…"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
						/>
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label htmlFor="expense-amount" className="label">
								Amount (₹)
							</label>
							<input
								id="expense-amount"
								className="field tabular-nums"
								inputMode="decimal"
								placeholder="0.00"
								value={amount}
								onChange={(e) => setAmount(e.target.value)}
							/>
						</div>
						<div>
							<label htmlFor="expense-payer" className="label">
								Paid by
							</label>
							<select
								id="expense-payer"
								className="field"
								value={actualPayer}
								onChange={(e) => setPayer(e.target.value)}
							>
								{!group.members.length && (
									<option value="">Choose a person</option>
								)}
								{group.members.map((m) => (
									<option key={m.id} value={m.id}>
										{m.name}
									</option>
								))}
							</select>
						</div>
					</div>
					<div>
						<label className="label" htmlFor="split-mode">
							Split method
						</label>
						<select
							id="split-mode"
							className="field"
							value={splitMode}
							onChange={(e) => {
								setSplitMode(e.target.value);
								setAllocations({});
								setError("");
							}}
						>
							<option value="equal">Equally</option>
							<option value="exact">Exact amounts</option>
							<option value="percentage">Percentages</option>
						</select>
					</div>
					<fieldset>
						<legend className="label">Split between</legend>
						<div className="flex flex-wrap gap-2">
							{group.members.map((m) => (
								<label
									key={m.id}
									className="flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-(--line) px-3 py-2 text-sm"
								>
									<input
										className="size-4 accent-(--accent)"
										type="checkbox"
										checked={!excluded.includes(m.id)}
										onChange={(e) =>
											setExcluded(
												e.target.checked
													? excluded.filter(
															(id) => id !== m.id,
														)
													: [...excluded, m.id],
											)
										}
									/>
									<span className="break-all">{m.name}</span>
								</label>
							))}
						</div>
					</fieldset>
					{splitMode !== "equal" && (
						<div className="space-y-3">
							{participants.map((m) => (
								<div
									key={m.id}
									className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-3"
								>
									<label
										className="wrap-break-word text-sm"
										htmlFor={`share-${m.id}`}
									>
										{m.name}{" "}
										{splitMode === "exact" ? "(₹)" : "(%)"}
									</label>
									<input
										id={`share-${m.id}`}
										className="field tabular-nums"
										inputMode="decimal"
										placeholder="0.00"
										value={allocations[m.id] ?? ""}
										onChange={(e) =>
											setAllocations({
												...allocations,
												[m.id]: e.target.value,
											})
										}
									/>
								</div>
							))}
							<p className="muted text-xs">
								{splitMode === "exact"
									? "Enter each person’s share. Amounts must match the expense total."
									: "Percentages must total 100%. Extra paise go to the largest fractional shares."}
							</p>
						</div>
					)}
					{splitMode === "equal" &&
						Number(amount) > 0 &&
						participants.length > 0 && (
							<p className="muted text-xs">
								About{" "}
								{money(
									Math.round(
										(Number(amount) * 100) /
											participants.length,
									),
								)}{" "}
								per person. Any extra paise are shared in group
								order.
							</p>
						)}
					<button className="primary w-full">Add expense</button>
				</fieldset>
				{group.members.length < 2 && (
					<p className="muted text-sm">
						Add two people to start recording expenses.
					</p>
				)}
				{error && (
					<p className="error" role="alert">
						{error}
					</p>
				)}
				<p className="text-sm text-(--accent)" role="status">
					{status}
				</p>
			</form>
		</section>
	);
}
