import { App, PluginSettingTab, Setting } from 'obsidian';
import type FriendsTrackerPlugin from '../main';

export class FriendsSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly plugin: FriendsTrackerPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Relationship level thresholds')
			.setHeading()
			.setDesc('Days without an interaction before a friend at this relationship level shows up as overdue.');

		const thresholds = this.plugin.settings.relationshipThresholds;

		for (const level of Object.keys(thresholds).sort()) {
			new Setting(containerEl)
				.setName(level)
				.addText((text) =>
					text
						.setPlaceholder('Relationship level')
						.setValue(level)
						.onChange(async (newLevel) => {
							const trimmed = newLevel.trim();
							if (!trimmed || trimmed === level) return;
							const days = thresholds[level];
							delete thresholds[level];
							thresholds[trimmed] = days ?? this.plugin.settings.defaultThresholdDays;
							await this.plugin.saveSettings();
							this.display();
						}),
				)
				.addText((text) =>
					text
						.setPlaceholder('Days')
						.setValue(String(thresholds[level] ?? ''))
						.onChange(async (value) => {
							const days = Number(value);
							if (Number.isFinite(days) && days > 0) {
								thresholds[level] = Math.floor(days);
								await this.plugin.saveSettings();
							}
						}),
				)
				.addExtraButton((button) =>
					button
						.setIcon('trash')
						.setTooltip('Remove this level')
						.onClick(async () => {
							delete thresholds[level];
							await this.plugin.saveSettings();
							this.display();
						}),
				);
		}

		let newLevelName = '';
		let newLevelDays = 30;
		new Setting(containerEl)
			.setName('Add relationship level')
			.addText((text) =>
				text.setPlaceholder('E.g. Best friend').onChange((value) => {
					newLevelName = value.trim();
				}),
			)
			.addText((text) =>
				text.setPlaceholder('Days').onChange((value) => {
					const parsed = Number(value);
					if (Number.isFinite(parsed) && parsed > 0) newLevelDays = Math.floor(parsed);
				}),
			)
			.addButton((button) =>
				button.setButtonText('Add').onClick(async () => {
					if (!newLevelName || thresholds[newLevelName] !== undefined) return;
					thresholds[newLevelName] = newLevelDays;
					await this.plugin.saveSettings();
					this.display();
				}),
			);

		new Setting(containerEl)
			.setName('Default overdue threshold (days)')
			.setDesc('Used for any relationship level not listed above, or notes with no relationship level set.')
			.addText((text) =>
				text.setValue(String(this.plugin.settings.defaultThresholdDays)).onChange(async (value) => {
					const days = Number(value);
					if (Number.isFinite(days) && days > 0) {
						this.plugin.settings.defaultThresholdDays = Math.floor(days);
						await this.plugin.saveSettings();
					}
				}),
			);

		new Setting(containerEl)
			.setName('Default calendar window (days)')
			.setDesc('How many trailing days the friends calendar shows by default.')
			.addText((text) =>
				text.setValue(String(this.plugin.settings.defaultCalendarWindowDays)).onChange(async (value) => {
					const days = Number(value);
					if (Number.isFinite(days) && days > 0) {
						this.plugin.settings.defaultCalendarWindowDays = Math.floor(days);
						await this.plugin.saveSettings();
					}
				}),
			);

		new Setting(containerEl)
			.setName('Rebuild interaction index now')
			.setDesc('Manually re-scan the vault if the calendar or overdue list looks stale.')
			.addButton((button) =>
				button.setButtonText('Rebuild').onClick(() => {
					this.plugin.interactionIndex.rebuildFull(this.plugin.app);
				}),
			);
	}
}
