import { Editor } from 'obsidian';
import type FriendsTrackerPlugin from '../main';
import { CALENDAR_CODEBLOCK_LANGUAGE, VIEW_TYPE_CALENDAR, VIEW_TYPE_OVERDUE } from '../utils/constants';

async function revealView(plugin: FriendsTrackerPlugin, viewType: string): Promise<void> {
	const existing = plugin.app.workspace.getLeavesOfType(viewType);
	const leaf = existing[0] ?? plugin.app.workspace.getRightLeaf(false) ?? plugin.app.workspace.getLeaf(true);
	if (existing.length === 0) {
		await leaf.setViewState({ type: viewType, active: true });
	}
	await plugin.app.workspace.revealLeaf(leaf);
}

export function registerCommands(plugin: FriendsTrackerPlugin): void {
	plugin.addCommand({
		id: 'open-friends-calendar',
		name: 'Open friends calendar',
		callback: () => void revealView(plugin, VIEW_TYPE_CALENDAR),
	});

	plugin.addCommand({
		id: 'open-overdue-friends',
		name: 'Open overdue friends',
		callback: () => void revealView(plugin, VIEW_TYPE_OVERDUE),
	});

	plugin.addCommand({
		id: 'insert-friends-calendar-block',
		name: 'Insert friends calendar block',
		editorCallback: (editor: Editor) => {
			editor.replaceSelection(`\`\`\`${CALENDAR_CODEBLOCK_LANGUAGE}\n\`\`\`\n`);
		},
	});

	plugin.addCommand({
		id: 'rebuild-friends-index',
		name: 'Rebuild friends interaction index',
		callback: () => plugin.interactionIndex.rebuildFull(plugin.app),
	});
}

export { revealView };
