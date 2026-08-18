import { Plugin } from 'obsidian';
import { registerCommands, revealView } from './commands';
import { InteractionIndex } from './interactionIndex';
import { DEFAULT_SETTINGS } from './settings';
import { FriendsTrackerSettings } from './types';
import { registerFriendsCalendarBlock } from './ui/calendarGridBlockProcessor';
import { CalendarGridView } from './ui/calendarView';
import { OverdueDashboardView } from './ui/overdueView';
import { FriendsSettingTab } from './ui/settingsTab';
import { VIEW_TYPE_CALENDAR, VIEW_TYPE_OVERDUE } from './utils/constants';

export default class FriendsTrackerPlugin extends Plugin {
	settings!: FriendsTrackerSettings;
	interactionIndex!: InteractionIndex;

	async onload() {
		await this.loadSettings();

		this.interactionIndex = new InteractionIndex();
		this.interactionIndex.attach(this);

		this.registerView(VIEW_TYPE_CALENDAR, (leaf) => new CalendarGridView(leaf, this, this.interactionIndex));
		this.registerView(VIEW_TYPE_OVERDUE, (leaf) => new OverdueDashboardView(leaf, this, this.interactionIndex));

		registerFriendsCalendarBlock(this, this.interactionIndex);
		registerCommands(this);

		this.addRibbonIcon('calendar-days', 'Open friends calendar', () => void revealView(this, VIEW_TYPE_CALENDAR));
		this.addRibbonIcon('alert-circle', 'Open overdue friends', () => void revealView(this, VIEW_TYPE_OVERDUE));

		this.addSettingTab(new FriendsSettingTab(this.app, this));
	}

	onunload() {
		this.app.workspace.getLeavesOfType(VIEW_TYPE_CALENDAR).forEach((leaf) => leaf.detach());
		this.app.workspace.getLeavesOfType(VIEW_TYPE_OVERDUE).forEach((leaf) => leaf.detach());
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<FriendsTrackerSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
