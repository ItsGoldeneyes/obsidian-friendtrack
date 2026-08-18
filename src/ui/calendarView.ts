import { ItemView, WorkspaceLeaf } from 'obsidian';
import { InteractionIndex } from '../interactionIndex';
import { CalendarGridOptions, FriendsTrackerHost } from '../types';
import { VIEW_TYPE_CALENDAR } from '../utils/constants';
import { renderCalendarGrid } from './calendarGrid';

export class CalendarGridView extends ItemView {
	private readonly options: CalendarGridOptions;
	private gridEl!: HTMLElement;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly host: FriendsTrackerHost,
		private readonly index: InteractionIndex,
	) {
		super(leaf);
		this.options = { days: host.settings.defaultCalendarWindowDays, sort: 'name' };
	}

	getViewType(): string {
		return VIEW_TYPE_CALENDAR;
	}

	getDisplayText(): string {
		return 'Friends calendar';
	}

	getIcon(): string {
		return 'calendar-days';
	}

	protected async onOpen(): Promise<void> {
		const container = this.contentEl;
		container.empty();
		container.addClass('friends-calendar-view');

		const toolbar = container.createDiv({ cls: 'friends-calendar-toolbar' });

		const daysLabel = toolbar.createEl('label', { text: 'Days: ' });
		const daysInput = daysLabel.createEl('input', {
			type: 'number',
			value: String(this.options.days),
			attr: { min: '1', max: '365' },
		});
		daysInput.addEventListener('change', () => {
			const parsed = Number(daysInput.value);
			if (Number.isFinite(parsed) && parsed > 0) {
				this.options.days = Math.floor(parsed);
				this.render();
			}
		});

		const sortLabel = toolbar.createEl('label', { text: 'Sort: ' });
		const sortSelect = sortLabel.createEl('select');
		sortSelect.createEl('option', { text: 'Name', value: 'name' });
		sortSelect.createEl('option', { text: 'Most overdue', value: 'overdue' });
		sortSelect.value = this.options.sort;
		sortSelect.addEventListener('change', () => {
			this.options.sort = sortSelect.value === 'overdue' ? 'overdue' : 'name';
			this.render();
		});

		this.gridEl = container.createDiv({ cls: 'friends-calendar-grid-container' });

		this.registerEvent(this.index.on('changed', () => this.render()));
		this.render();
	}

	private render(): void {
		renderCalendarGrid(this.gridEl, this.host.app, this.index, this.host.settings, this.options);
	}
}
