import { App } from 'obsidian';
import { InteractionIndex } from '../interactionIndex';
import { getThresholdForLevel } from '../settings';
import { CalendarGridOptions, FriendsTrackerSettings, PersonRecord } from '../types';
import { todayLocalDateString, trailingDateWindow } from '../utils/dateUtils';

function sortPersons(
	persons: PersonRecord[],
	index: InteractionIndex,
	settings: FriendsTrackerSettings,
	sort: CalendarGridOptions['sort'],
): PersonRecord[] {
	if (sort === 'overdue') {
		const overduePaths = new Set(index.getOverdueList(settings).map((e) => e.person.path));
		return [...persons].sort((a, b) => {
			const aOverdue = overduePaths.has(a.path) ? 0 : 1;
			const bOverdue = overduePaths.has(b.path) ? 0 : 1;
			if (aOverdue !== bOverdue) return aOverdue - bOverdue;
			return a.displayName.localeCompare(b.displayName);
		});
	}
	return [...persons].sort((a, b) => a.displayName.localeCompare(b.displayName));
}

/** Pure DOM builder: renders a persons x trailing-days grid into `container`. Caller owns/empties the container. */
export function renderCalendarGrid(
	container: HTMLElement,
	app: App,
	index: InteractionIndex,
	settings: FriendsTrackerSettings,
	options: CalendarGridOptions,
): void {
	container.empty();

	const dates = trailingDateWindow(todayLocalDateString(), options.days);
	const persons = sortPersons(index.getPersons(), index, settings, options.sort);

	if (persons.length === 0) {
		container.createEl('p', {
			text: 'No person notes found yet (add "type: Person" to a note\'s frontmatter).',
			cls: 'friends-calendar-empty',
		});
		return;
	}

	const table = container.createEl('table', { cls: 'friends-calendar-grid' });

	const headerRow = table.createEl('tr');
	headerRow.createEl('th', { text: '', cls: 'friends-calendar-corner' });
	for (const date of dates) {
		const day = date.slice(8, 10);
		headerRow.createEl('th', { text: day, cls: 'friends-calendar-date-header', attr: { title: date } });
	}

	for (const person of persons) {
		const row = table.createEl('tr');
		const nameCell = row.createEl('td', { cls: 'friends-calendar-name' });
		const link = nameCell.createEl('a', { text: person.displayName, href: '#' });
		link.addEventListener('click', (evt) => {
			evt.preventDefault();
			void app.workspace.openLinkText(person.path, '', false);
		});

		const threshold = getThresholdForLevel(settings, person.relationshipLevel);
		const hitDates = index.getInteractionDatesInRange(
			person.path,
			dates[0] ?? '',
			dates[dates.length - 1] ?? '',
		);

		for (const date of dates) {
			const hit = hitDates.has(date);
			row.createEl('td', {
				cls: hit ? 'friends-calendar-cell friends-calendar-cell--hit' : 'friends-calendar-cell',
				attr: { title: `${person.displayName} — ${date}${hit ? ' (interaction)' : ''} — threshold ${threshold}d` },
			});
		}
	}
}
