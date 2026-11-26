import { useMemo, useState } from "react";
import { getBalances, settle } from "../lib/balances";
import { money } from "../lib/expenses";
import { markSettled, undoPayment } from "../lib/payments";
export default function BalancePanel({ group, onChange }) {
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	function record(payment) {
		try {
			onChange(markSettled(group, payment));
			setError("");
			setStatus("Payment recorded. Balances updated.");
		} catch (error) {
			setError(error.message);
			setStatus("");
		}
	}
	const balances = useMemo(() => getBalances(group), [group]);
	const payments = useMemo(() => settle(balances), [balances]);
	const name = (id) => group.members.find((m) => m.id === id)?.name;
	return (
		<div className="space-y-6">
			<section className="panel" aria-labelledby="balances-title">
				<h2 id="balances-title" className="text-lg font-semibold">
					Everyone’s balance
				</h2>
				<p className="muted mt-1 text-sm">Every share accounted for.</p>
				{!balances.length ? (
					<p className="muted py-8 text-center text-sm">
						Add your group to see balances here.
					</p>
				) : (
					<ul className="mt-4 divide-y divide-(--line)">
						{balances.map((b) => (
							<li key={b.id} className="py-4">
								<div className="flex items-start justify-between gap-3">
									<span className="min-w-0 wrap-break-word font-medium">
										{b.name}
									</span>
									<div className="shrink-0 text-right">
										<span
											className={`font-semibold tabular-nums ${b.net > 0 ? "text-(--accent)" : ""}`}
										>
											{money(Math.abs(b.net))}
										</span>
										<p className="muted mt-0.5 text-xs">
											{b.net > 0
												? "gets back"
												: b.net < 0
													? "owes"
													: "all square"}
										</p>
									</div>
								</div>
								<p className="muted mt-2 text-xs tabular-nums">
									Paid {money(b.paid)}{" "}
									<span aria-hidden="true">·</span> Share{" "}
									{money(b.share)}
								</p>
								{(b.sent > 0 || b.received > 0) && (
									<p className="muted mt-1 text-xs">
										Settlements: sent {money(b.sent)} ·
										received {money(b.received)}
									</p>
								)}
							</li>
						))}
					</ul>
				)}
			</section>
			<section
				className="panel border-(--accent)!"
				aria-labelledby="settle-title"
			>
				<div className="flex items-baseline justify-between gap-3">
					<h2 id="settle-title" className="text-lg font-semibold">
						Settle up
					</h2>
					<span className="eyebrow">
						{payments.length}{" "}
						{payments.length === 1 ? "payment" : "payments"}
					</span>
				</div>
				<p className="muted mt-1 text-sm">
					The fewest payments to get everyone even.
				</p>
				<p className="muted mt-2 text-xs">
					Mark a payment only after the money has been transferred.
				</p>
				{error && (
					<p role="alert" className="error">
						{error}
					</p>
				)}
				<p role="status" className="mt-2 text-sm text-(--accent)">
					{status}
				</p>
				{!payments.length ? (
					<div className="py-7">
						<p className="font-medium">
							{group.expenses.length
								? "You’re all square."
								: "Nothing to settle yet."}
						</p>
						<p className="muted mt-1 text-sm">
							{group.expenses.length
								? "Everyone has paid their fair share."
								: "Payments will appear as you add expenses."}
						</p>
					</div>
				) : (
					<ol className="mt-4 space-y-3">
						{payments.map((p, i) => (
							<li
								key={`${p.from}-${p.to}`}
								className="rounded-xl bg-(--page) p-4"
							>
								<p className="wrap-break-word text-sm leading-6">
									<span className="muted mr-2 text-xs">
										{String(i + 1).padStart(2, "0")}
									</span>
									<strong>{name(p.from)}</strong> pays{" "}
									<strong>{name(p.to)}</strong>
								</p>
								<p className="mt-1 text-xl font-semibold tabular-nums text-(--accent)">
									{money(p.amount)}
								</p>
								<button
									className="secondary mt-3 w-full"
									onClick={() => record(p)}
									aria-label={`Mark ${name(p.from)} to ${name(p.to)} as settled`}
								>
									Mark as settled
								</button>
							</li>
						))}
					</ol>
				)}
				{group.payments?.length > 0 && (
					<div className="mt-5 border-t border-(--line) pt-4">
						<h3 className="text-sm font-semibold">
							Recorded payments
						</h3>
						<ul className="mt-2 divide-y divide-(--line)">
							{group.payments.map((p) => (
								<li
									key={p.id}
									className="flex items-start justify-between gap-3 py-3"
								>
									<p className="min-w-0 wrap-break-word text-sm leading-6">
										{name(p.from)} paid {name(p.to)}
										<span className="block font-medium tabular-nums">
											{money(p.amount)}
										</span>
									</p>
									<button
										className="secondary shrink-0"
										aria-label={`Undo payment from ${name(p.from)} to ${name(p.to)}`}
										onClick={() => {
											onChange(undoPayment(group, p.id));
											setError("");
											setStatus(
												"Payment undone. Balances updated.",
											);
										}}
									>
										Undo
									</button>
								</li>
							))}
						</ul>
					</div>
				)}
			</section>
		</div>
	);
}
