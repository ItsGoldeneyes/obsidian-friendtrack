import { MarkdownPostProcessorContext, MarkdownRenderChild, Plugin } from 'obsidian';
import { InteractionIndex } from '../interactionIndex';
import { CalendarGridOptions, FriendsTrackerHost } from '../types';
import { CALENDAR_CODEBLOCK_LANGUAGE } from '../utils/constants';
import { renderCalendarGrid } from './calendarGrid';

function parseOptions(source: string, host: FriendsTrackerHost): CalendarGridOptions {
	const options: CalendarGridOptions = {
		days: host.settings.defaultCalendarWindowDays,
		sort: 'name',
	};

	for (const line of source.split('\n')) {
		const match = /^\s*(\w+)\s*:\s*(.+?)\s*$/.exec(line);
		if (!match) continue;
		const [, key, value] = match;
		if (key === 'days') {
			const parsed = Number(value);
			if (Number.isFinite(parsed) && parsed > 0) options.days = Math.floor(parsed);
		} else if (key === 'sort' && (value === 'name' || value === 'overdue')) {
			options.sort = value;
		}
	}

	return options;
}

class FriendsCalendarBlockChild extends MarkdownRenderChild {
	constructor(
		containerEl: HTMLElement,
		private readonly host: FriendsTrackerHost,
		private readonly index: InteractionIndex,
		private readonly options: CalendarGridOptions,
	) {
		super(containerEl);
	}

	onload(): void {
		this.render();
		this.registerEvent(this.index.on('changed', () => this.render()));
	}

	private render(): void {
		renderCalendarGrid(this.containerEl, this.host.app, this.index, this.host.settings, this.options);
	}
}

export function registerFriendsCalendarBlock(plugin: Plugin & FriendsTrackerHost, index: InteractionIndex): void {
	plugin.registerMarkdownCodeBlockProcessor(
		CALENDAR_CODEBLOCK_LANGUAGE,
		(source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
			const options = parseOptions(source, plugin);
			const child = new FriendsCalendarBlockChild(el, plugin, index, options);
			ctx.addChild(child);
		},
	);
}
