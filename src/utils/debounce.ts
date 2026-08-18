export function debounce(fn: () => void, delayMs: number): () => void {
	let timeoutId: number | undefined;
	return () => {
		if (timeoutId !== undefined) window.clearTimeout(timeoutId);
		timeoutId = window.setTimeout(fn, delayMs);
	};
}
