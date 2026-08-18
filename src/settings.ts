import { FriendsTrackerSettings } from './types';
import {
	DEFAULT_CALENDAR_WINDOW_DAYS,
	DEFAULT_RELATIONSHIP_THRESHOLDS,
	DEFAULT_THRESHOLD_DAYS,
} from './utils/constants';

export const DEFAULT_SETTINGS: FriendsTrackerSettings = {
	relationshipThresholds: { ...DEFAULT_RELATIONSHIP_THRESHOLDS },
	defaultThresholdDays: DEFAULT_THRESHOLD_DAYS,
	defaultCalendarWindowDays: DEFAULT_CALENDAR_WINDOW_DAYS,
};

/** Single source of truth for resolving a relationship level to its overdue threshold. */
export function getThresholdForLevel(
	settings: FriendsTrackerSettings,
	level: string | undefined,
): number {
	if (level === undefined) return settings.defaultThresholdDays;
	return settings.relationshipThresholds[level] ?? settings.defaultThresholdDays;
}

export function isLevelMapped(settings: FriendsTrackerSettings, level: string | undefined): boolean {
	if (level === undefined) return false;
	return settings.relationshipThresholds[level] !== undefined;
}
