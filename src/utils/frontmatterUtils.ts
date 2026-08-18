import { App, CachedMetadata, TFile } from 'obsidian';

function toStringValue(value: unknown): string {
	if (typeof value === 'string') return value.trim();
	if (typeof value === 'number' || typeof value === 'boolean') return String(value).trim();
	return '';
}

function normalizeTypeValues(value: unknown): string[] {
	if (value === undefined || value === null) return [];
	if (Array.isArray(value)) return value.map(toStringValue).filter((v) => v.length > 0);
	const single = toStringValue(value);
	return single ? [single] : [];
}

export function hasType(cache: CachedMetadata | null, type: string): boolean {
	const values = normalizeTypeValues(cache?.frontmatter?.Type as unknown);
	return values.some((v) => v.toLowerCase() === type.toLowerCase());
}

export function getRelationshipLevel(cache: CachedMetadata | null): string | undefined {
	const raw: unknown = cache?.frontmatter?.['Relationship Level'];
	const trimmed = toStringValue(raw);
	return trimmed.length > 0 ? trimmed : undefined;
}

function stripSubpath(link: string): string {
	const hashIndex = link.indexOf('#');
	const caretIndex = link.indexOf('^');
	let end = link.length;
	if (hashIndex !== -1) end = Math.min(end, hashIndex);
	if (caretIndex !== -1) end = Math.min(end, caretIndex);
	return link.slice(0, end);
}

/** Resolves a note's outgoing wikilinks to existing files, deduped, skipping unresolved (typo'd) links. */
export function getOutgoingLinkTargets(app: App, file: TFile): TFile[] {
	const cache = app.metadataCache.getFileCache(file);
	const links = cache?.links ?? [];
	const resolved = new Map<string, TFile>();
	for (const link of links) {
		const linkpath = stripSubpath(link.link);
		if (!linkpath) continue;
		const dest = app.metadataCache.getFirstLinkpathDest(linkpath, file.path);
		if (dest) resolved.set(dest.path, dest);
	}
	return Array.from(resolved.values());
}
