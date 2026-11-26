import { useEffect, useRef } from "react";
export default function ResetGroup({ onReset, onClose }) {
	const ref = useRef(null);
	useEffect(() => {
		const dialog = ref.current;
		dialog.showModal();
		return () => dialog.close();
	}, []);
	return (
		<dialog
			ref={ref}
			onCancel={onClose}
			aria-labelledby="reset-title"
			className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-(--line) bg-(--panel) p-6 text-(--ink) backdrop:bg-black/50"
		>
			<h2 id="reset-title" className="text-xl font-semibold">
				Start a fresh ledger?
			</h2>
			<p className="muted mt-3 text-sm leading-6">
				This removes every member, expense and recorded payment from this group.
				This cannot be undone.
			</p>
			<div className="mt-6 flex justify-end gap-3">
				<button autoFocus className="secondary" onClick={onClose}>
					Keep group
				</button>
				<button className="primary" onClick={onReset}>
					Reset group
				</button>
			</div>
		</dialog>
	);
}
