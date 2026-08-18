const DAILY_NOTE_FILENAME_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
	if (month === 2 && isLeapYear(year)) return 29;
	return DAYS_IN_MONTH[month - 1] ?? 0;
}

/** Validates that `basename` is a real calendar date in `YYYY-MM-DD` form, returning the canonical date string or null. */
export function parseDailyNoteBasename(basename: string): string | null {
	const match = DAILY_NOTE_FILENAME_RE.exec(basename);
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	if (month < 1 || month > 12) return null;
	if (day < 1 || day > daysInMonth(year, month)) return null;
	return basename;
}

export function isDailyNoteBasename(basename: string): boolean {
	return parseDailyNoteBasename(basename) !== null;
}

function toLocalDate(dateString: string): Date {
	const match = DAILY_NOTE_FILENAME_RE.exec(dateString);
	if (!match) {
		throw new Error(`Invalid date string: ${dateString}`);
	}
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	return new Date(year, month - 1, day);
}

export function todayLocalDateString(): string {
	const now = new Date();
	return dateToString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function dateToString(year: number, month: number, day: number): string {
	const mm = String(month).padStart(2, '0');
	const dd = String(day).padStart(2, '0');
	return `${year}-${mm}-${dd}`;
}

/** Whole-day difference (b - a), computed from local date components to avoid UTC parse day-shift. */
export function daysBetween(a: string, b: string): number {
	const msPerDay = 24 * 60 * 60 * 1000;
	const dateA = toLocalDate(a);
	const dateB = toLocalDate(b);
	return Math.round((dateB.getTime() - dateA.getTime()) / msPerDay);
}

/** Returns `count` date strings ending at (and including) `endDateString`, oldest first. */
export function trailingDateWindow(endDateString: string, count: number): string[] {
	const end = toLocalDate(endDateString);
	const dates: string[] = [];
	for (let offset = count - 1; offset >= 0; offset--) {
		const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - offset);
		dates.push(dateToString(d.getFullYear(), d.getMonth() + 1, d.getDate()));
	}
	return dates;
}
