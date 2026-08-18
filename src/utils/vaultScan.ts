import { App, TFile } from 'obsidian';
import { EventRecord, PersonRecord } from '../types';
import { isDailyNoteBasename } from './dateUtils';
import { getOutgoingLinkTargets, getRelationshipLevel, hasType } from './frontmatterUtils';

export interface VaultScanResult {
	persons: Map<string, PersonRecord>;
	events: Map<string, EventRecord>;
	dailyNotePaths: Set<string>;
	interactions: Map<string, Set<string>>;
}

/**
 * Two passes: classify every note first, then resolve daily-note outgoing links
 * against the already-known persons/events. This makes the two-hop event
 * resolution independent of file scan order.
 */
export function scanVaultFull(app: App): VaultScanResult {
	const persons = new Map<string, PersonRecord>();
	const events = new Map<string, EventRecord>();
	const dailyNotePaths = new Set<string>();

	for (const file of app.vault.getMarkdownFiles()) {
		const cache = app.metadataCache.getFileCache(file);

		if (hasType(cache, 'Person')) {
			persons.set(file.path, {
				path: file.path,
				displayName: file.basename,
				relationshipLevel: getRelationshipLevel(cache),
			});
		}

		if (hasType(cache, 'Event')) {
			events.set(file.path, { path: file.path, personPaths: new Set() });
		}

		if (isDailyNoteBasename(file.basename)) {
			dailyNotePaths.add(file.path);
		}
	}

	// Populate each event's direct person links before resolving daily notes against them.
	for (const event of events.values()) {
		const file = app.vault.getAbstractFileByPath(event.path);
		if (!(file instanceof TFile)) continue;
		const targets = getOutgoingLinkTargets(app, file);
		for (const target of targets) {
			if (persons.has(target.path)) event.personPaths.add(target.path);
		}
	}

	const interactions = new Map<string, Set<string>>();
	const addInteraction = (personPath: string, date: string) => {
		let dates = interactions.get(personPath);
		if (!dates) {
			dates = new Set<string>();
			interactions.set(personPath, dates);
		}
		dates.add(date);
	};

	for (const dailyPath of dailyNotePaths) {
		const file = app.vault.getAbstractFileByPath(dailyPath);
		if (!(file instanceof TFile)) continue;
		const date = file.basename;
		const targets = getOutgoingLinkTargets(app, file);
		for (const target of targets) {
			if (persons.has(target.path)) {
				addInteraction(target.path, date);
				continue;
			}
			const event = events.get(target.path);
			if (event) {
				for (const personPath of event.personPaths) {
					addInteraction(personPath, date);
				}
			}
		}
	}

	return { persons, events, dailyNotePaths, interactions };
}
