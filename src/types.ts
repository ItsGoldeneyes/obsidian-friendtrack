import { App } from 'obsidian';

/** Minimal shape UI modules need from the plugin instance, to avoid importing main.ts and creating cycles. */
export interface FriendsTrackerHost {
	app: App;
	settings: FriendsTrackerSettings;
}

export interface PersonRecord {
	path: string;
	displayName: string;
	relationshipLevel: string | undefined;
}

export interface EventRecord {
	path: string;
	personPaths: Set<string>;
}

export type RelationshipThresholds = Record<string, number>;

export interface FriendsTrackerSettings {
	relationshipThresholds: RelationshipThresholds;
	defaultThresholdDays: number;
	defaultCalendarWindowDays: number;
}

export interface CalendarGridOptions {
	days: number;
	sort: 'name' | 'overdue';
}

export interface OverdueEntry {
	person: PersonRecord;
	lastInteractionDate: string | undefined;
	daysSince: number;
	thresholdDays: number;
	overdueBy: number;
	levelIsUnmapped: boolean;
}
