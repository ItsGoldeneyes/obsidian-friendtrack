# Friend Tracker

An Obsidian plugin for tracking your relationships and interactions with friends.

## How it works

- Mark a note as a person by adding a `Type: Person` property to its frontmatter. Add a `Relationship Level` property (e.g. `Best Friend`, `Partner`, `Friend`) to indicate how close the relationship is.
- Log interactions by linking a person note from a daily/calendar note — any note whose filename is a bare date (`YYYY-MM-DD.md`, e.g. `2026-08-17.md`). Simply writing `[[Amy Cachero]]` anywhere in that day's note counts as an interaction with Amy on that date.
- You can also log a shared event once and link several people to it: create a note with `Type: Event` in its frontmatter, link the people involved (`[[Person A]]`, `[[Person B]]`), then link that event note from the relevant daily note. Everyone linked from the event note is credited with an interaction on the daily note's date.
- The plugin builds a live index of these interactions in the background and keeps it up to date as you edit, rename, or delete notes.

## Features

### Friends calendar

A grid of every person against a trailing window of days, so you can see interaction gaps at a glance.

- **Embed it in any note** with a `friends-calendar` code block:

  ````markdown
  ```friends-calendar
  days: 30
  sort: name
  ```
  ````

  Supported options (both optional):
  - `days` — how many trailing days to show (defaults to the "Default calendar window" setting).
  - `sort` — `name` or `overdue` (most-overdue-first).

- **Or open it as a dedicated pane** via the ribbon icon (calendar icon) or the command "Open friends calendar", which adds a small toolbar to change the day window and sort order on the fly.

Click any person's name in the grid to open their note.

### Overdue friends dashboard

Open via the ribbon icon (alert icon) or the command "Open overdue friends" to see who you're overdue to contact, most-overdue first. Each entry shows their relationship level, days since your last logged interaction (or "Never logged an interaction"), and the threshold that was used. The plugin never shows popups or notifications on its own — this dashboard is the only place overdue alerts appear, and you check it when you want to.

Use the refresh icon in the view header to force a manual re-scan of the vault if anything looks stale.

### Settings

Under **Settings → Friend Tracker**:

- Add, rename, or remove relationship levels and set how many days without contact before someone at that level counts as overdue (seeded with `Partner`, `Best Friend`, `Close Friend`, `Friend`, and `Acquaintance` — edit freely, since relationship level is just free text on your notes).
- A default threshold, used for anyone whose relationship level isn't listed above, or who has no `Relationship Level` set at all.
- A default calendar window, used by the calendar view and any `friends-calendar` block that doesn't specify `days`.
- A manual "Rebuild interaction index now" button.

## Commands

| Command | Description |
| --- | --- |
| Open friends calendar | Opens the calendar grid in a dedicated pane |
| Open overdue friends | Opens the overdue-friends dashboard |
| Insert friends calendar block | Inserts a `friends-calendar` code block at the cursor |
| Rebuild friends interaction index | Forces a full re-scan of the vault |

## Notes on how interactions are counted

- Only links found in daily notes (and, one hop further, in event notes linked from a daily note) are counted — a person note linking to another person note does **not** count as an interaction.
- Interaction dates always come from the daily note doing the linking, never from the linked event note.
- Wikilink aliases and subpath links (`[[Note|Alias]]`, `[[Note#Heading]]`) resolve correctly to the target note.

## Manually installing the plugin

Copy `main.js`, `manifest.json`, and `styles.css` into `VaultFolder/.obsidian/plugins/adamz-plugin/`, then enable the plugin under **Settings → Community plugins**.

## Development

- `npm install` — install dependencies.
- `npm run dev` — compile in watch mode.
- `npm run build` — type-check and produce a production build.
- `npm run lint` — run ESLint (including Obsidian-specific rules).
