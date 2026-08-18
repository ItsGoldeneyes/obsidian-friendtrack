import { App, Events, Plugin } from 'obsidian';
import { getThresholdForLevel, isLevelMapped } from './settings';
import { FriendsTrackerSettings, OverdueEntry, PersonRecord } from './types';
import { REBUILD_DEBOUNCE_MS } from './utils/constants';
import { daysBetween, todayLocalDateString } from './utils/dateUtils';
import { debounce } from './utils/debounce';
import { scanVaultFull, VaultScanResult } from './utils/vaultScan';

const EMPTY_SCAN: VaultScanResult = {
	persons: new Map(),
	events: new Map(),
	dailyNotePaths: new Set(),
	interactions: new Map(),
};

/** In-memory index of persons/events/interactions, rebuilt from the vault and kept fresh via Obsidian's own events. */
export class InteractionIndex extends Events {
	private scan: VaultScanResult = EMPTY_SCAN;

	rebuildFull(app: App): void {
		this.scan = scanVaultFull(app);
		this.trigger('changed');
	}

	/** Registers vault/metadataCache listeners and performs the deferred initial scan. Call once from onload. */
	attach(plugin: Plugin): void {
		const requestRebuild = debounce(() => this.rebuildFull(plugin.app), REBUILD_DEBOUNCE_MS);

		plugin.registerEvent(plugin.app.metadataCache.on('changed', requestRebuild));
		plugin.registerEvent(plugin.app.metadataCache.on('deleted', requestRebuild));
		plugin.registerEvent(plugin.app.vault.on('rename', requestRebuild));

		plugin.app.workspace.onLayoutReady(() => this.rebuildFull(plugin.app));
	}

	getPersons(): PersonRecord[] {
		return Array.from(this.scan.persons.values());
	}

	getLastInteractionDate(personPath: string): string | undefined {
		const dates = this.scan.interactions.get(personPath);
		if (!dates || dates.size === 0) return undefined;
		const sorted = Array.from(dates).sort();
		return sorted[sorted.length - 1];
	}

	getInteractionDatesInRange(personPath: string, fromDate: string, toDate: string): Set<string> {
		const dates = this.scan.interactions.get(personPath);
		if (!dates) return new Set();
		const inRange = new Set<string>();
		for (const date of dates) {
			if (date >= fromDate && date <= toDate) inRange.add(date);
		}
		return inRange;
	}

	getOverdueList(settings: FriendsTrackerSettings): OverdueEntry[] {
		const today = todayLocalDateString();
		const entries: OverdueEntry[] = [];

		for (const person of this.getPersons()) {
			const lastInteractionDate = this.getLastInteractionDate(person.path);
			const daysSince = lastInteractionDate
				? daysBetween(lastInteractionDate, today)
				: Number.POSITIVE_INFINITY;
			const thresholdDays = getThresholdForLevel(settings, person.relationshipLevel);
			const overdueBy = daysSince - thresholdDays;

			if (overdueBy > 0) {
				entries.push({
					person,
					lastInteractionDate,
					daysSince,
					thresholdDays,
					overdueBy,
					levelIsUnmapped: !isLevelMapped(settings, person.relationshipLevel),
				});
			}
		}

		return entries.sort((a, b) => b.overdueBy - a.overdueBy);
	}
}
