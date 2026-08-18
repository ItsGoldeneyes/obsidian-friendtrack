import { ItemView, WorkspaceLeaf } from 'obsidian';
import { InteractionIndex } from '../interactionIndex';
import { FriendsTrackerHost } from '../types';
import { VIEW_TYPE_OVERDUE } from '../utils/constants';

export class OverdueDashboardView extends ItemView {
	constructor(
		leaf: WorkspaceLeaf,
		private readonly host: FriendsTrackerHost,
		private readonly index: InteractionIndex,
	) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_OVERDUE;
	}

	getDisplayText(): string {
		return 'Overdue friends';
	}

	getIcon(): string {
		return 'alert-circle';
	}

	protected async onOpen(): Promise<void> {
		this.addAction('refresh-cw', 'Rebuild interaction index', () => {
			this.index.rebuildFull(this.host.app);
		});

		this.registerEvent(this.index.on('changed', () => this.render()));
		this.render();
	}

	private render(): void {
		const container = this.contentEl;
		container.empty();
		container.addClass('friends-overdue-view');

		const entries = this.index.getOverdueList(this.host.settings);

		if (entries.length === 0) {
			container.createEl('p', { text: "Nobody's overdue for contact right now." });
			return;
		}

		const list = container.createEl('ul', { cls: 'friends-overdue-list' });

		for (const entry of entries) {
			const item = list.createEl('li', {
				cls:
					entry.overdueBy > entry.thresholdDays
						? 'friends-overdue-item friends-overdue-item--severe'
						: 'friends-overdue-item',
			});

			const link = item.createEl('a', { text: entry.person.displayName, cls: 'friends-overdue-name', href: '#' });
			link.addEventListener('click', (evt) => {
				evt.preventDefault();
				void this.host.app.workspace.openLinkText(entry.person.path, '', false);
			});

			const levelText = entry.person.relationshipLevel
				? entry.levelIsUnmapped
					? `Unmapped level "${entry.person.relationshipLevel}" — using default`
					: entry.person.relationshipLevel
				: 'No relationship level set';

			const lastContactText = entry.lastInteractionDate
				? `${entry.daysSince} day(s) since last contact (${entry.lastInteractionDate})`
				: 'Never logged an interaction';

			item.createDiv({ text: levelText, cls: 'friends-overdue-level' });
			item.createDiv({
				text: `${lastContactText} — threshold ${entry.thresholdDays}d`,
				cls: 'friends-overdue-detail',
			});
		}
	}
}
