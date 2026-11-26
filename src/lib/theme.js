export function initialTheme(saved, prefersDark) {
	return saved === "light" || saved === "dark"
		? saved
		: prefersDark
			? "dark"
			: "light";
}
