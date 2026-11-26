import { useEffect, useState } from "react";
import ResetGroup from "./components/ResetGroup";
import { loadGroup, saveGroup, browserStorage } from "./lib/storage";
import BalancePanel from "./components/BalancePanel";
import { money } from "./lib/expenses";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import MemberPanel from "./components/MemberPanel";
import { emptyGroup } from "./lib/group";
import { initialTheme } from "./lib/theme";

function readTheme() {
	let saved;
	try {
		saved = localStorage.getItem("expense-theme");
	} catch {
		/* Theme remains usable without storage. */
	}
	return initialTheme(
		saved,
		window.matchMedia("(prefers-color-scheme: dark)").matches,
	);
}

export default function App() {
	const [initial] = useState(() => loadGroup(browserStorage()));
	const [group, setGroup] = useState(initial.group);
	const [storageError, setStorageError] = useState(initial.error);
	const [resetOpen, setResetOpen] = useState(false);
	const [formKey, setFormKey] = useState(0);
	function updateGroup(next) {
		setGroup(next);
		setStorageError(saveGroup(browserStorage(), next));
	}
	function resetGroup() {
		updateGroup(emptyGroup());
		setFormKey((value) => value + 1);
		setResetOpen(false);
	}
	const [theme, setTheme] = useState(readTheme);
	useEffect(() => {
		document.documentElement.classList.toggle("dark", theme === "dark");
		try {
			localStorage.setItem("expense-theme", theme);
		} catch {
			/* Preference lasts for this session. */
		}
	}, [theme]);
	return (
		<div className="mx-auto max-w-6xl px-4 pb-16 sm:px-8">
			<header className="flex items-center justify-between border-b border-(--line) py-6">
				<a
					href="#main"
					className="flex items-center gap-3 font-semibold tracking-tight"
				>
					<span
						aria-hidden="true"
						className="grid size-9 place-items-center rounded-lg bg-(--accent) text-xl text-(--page)"
					>
						÷
					</span>{" "}
					Split together
				</a>
				<button
					className="secondary"
					onClick={() =>
						setTheme(theme === "dark" ? "light" : "dark")
					}
					aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
				>
					{theme === "dark" ? "Light" : "Dark"} mode
				</button>
			</header>
			<main id="main" className="pt-10 sm:pt-14">
				<div className="flex items-center justify-between gap-3">
					<p className="eyebrow">The group ledger</p>
					<button
						className="secondary"
						onClick={() => setResetOpen(true)}
					>
						Reset group
					</button>
				</div>
				{storageError && (
					<p
						role="alert"
						className="error rounded-lg border border-current p-3"
					>
						{storageError}
					</p>
				)}
				<h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
					Good times. Fair shares.
				</h1>
				<p className="muted mt-3 max-w-lg text-sm leading-6">
					Keep shared expenses in one place, and know exactly who owes
					what.
				</p>
				<div className="mt-8 border-y border-(--line) py-5">
					<p className="eyebrow">Total shared spending</p>
					<p className="mt-2 text-3xl font-semibold tabular-nums">
						{money(
							group.expenses.reduce(
								(sum, e) => sum + e.amount,
								0,
							),
						)}
					</p>
				</div>
				<MemberPanel
					key={`members-${formKey}`}
					group={group}
					onChange={updateGroup}
				/>
				<div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
					<div className="space-y-6">
						<ExpenseForm
							key={`expenses-${formKey}`}
							group={group}
							onChange={updateGroup}
						/>
						<ExpenseList group={group} onChange={updateGroup} />
					</div>
					<BalancePanel
						key={`balances-${formKey}`}
						group={group}
						onChange={updateGroup}
					/>
				</div>
			</main>
			<footer className="muted mt-10 text-xs">
				{storageError
					? "Changes may not be saved."
					: "Saved on this browser. Your group stays with you."}
			</footer>
			{resetOpen && (
				<ResetGroup
					onReset={resetGroup}
					onClose={() => setResetOpen(false)}
				/>
			)}
		</div>
	);
}
