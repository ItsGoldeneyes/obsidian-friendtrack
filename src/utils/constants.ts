export const VIEW_TYPE_CALENDAR = 'friends-tracker-calendar';
export const VIEW_TYPE_OVERDUE = 'friends-tracker-overdue';

export const CALENDAR_CODEBLOCK_LANGUAGE = 'friends-calendar';

export const REBUILD_DEBOUNCE_MS = 400;

export const DEFAULT_RELATIONSHIP_THRESHOLDS: Record<string, number> = {
	Partner: 3,
	'Best Friend': 10,
	'Close Friend': 14,
	Friend: 30,
	Acquaintance: 90,
};

export const DEFAULT_THRESHOLD_DAYS = 30;
export const DEFAULT_CALENDAR_WINDOW_DAYS = 30;
