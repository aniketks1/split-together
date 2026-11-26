import { useState } from "react";
import { addMember, removeMember } from "../lib/group";

export default function MemberPanel({ group, onChange }) {
	const [name, setName] = useState("");
	const [error, setError] = useState("");
	function submit(event) {
		event.preventDefault();
		try {
			onChange(addMember(group, name));
			setName("");
			setError("");
		} catch (error) {
			setError(error.message);
		}
	}
	function remove(id) {
		try {
			onChange(removeMember(group, id));
			setError("");
		} catch (error) {
			setError(error.message);
		}
	}
	return (
		<section className="panel mt-8" aria-labelledby="group-title">
			<div className="flex items-baseline justify-between gap-4">
				<h2 id="group-title" className="text-lg font-semibold">
					Your group
				</h2>
				<span className="muted text-xs">
					{group.members.length} / 10 people
				</span>
			</div>
			<p className="muted mt-1 text-sm">
				Add the people sharing the bill. You need at least two to get
				started.
			</p>
			<ul className="my-5 flex flex-wrap gap-2">
				{group.members.map((member, index) => (
					<li
						key={member.id}
						className="flex max-w-full items-center gap-2 rounded-full border border-[var(--line)] py-1.5 pl-2 pr-1.5"
					>
						<span
							aria-hidden="true"
							className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--page)] text-xs font-semibold"
						>
							{index + 1}
						</span>
						<span className="break-all text-sm">{member.name}</span>
						<button
							className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-[var(--page)]"
							aria-label={`Remove ${member.name}`}
							onClick={() => remove(member.id)}
						>
							×
						</button>
					</li>
				))}
			</ul>
			<form
				onSubmit={submit}
				noValidate
				className="flex max-w-md items-end gap-2"
			>
				<div className="min-w-0 flex-1">
					<label className="label" htmlFor="member-name">
						Member name
					</label>
					<input
						id="member-name"
						className="field"
						placeholder="e.g. Rahul"
						value={name}
						onChange={(event) => setName(event.target.value)}
						aria-describedby={error ? "member-error" : undefined}
						autoComplete="off"
					/>
				</div>
				<button
					className="primary shrink-0"
					disabled={group.members.length >= 10}
				>
					Add person
				</button>
			</form>
			{error && (
				<p className="error" role="alert" id="member-error">
					{error}
				</p>
			)}
		</section>
	);
}
