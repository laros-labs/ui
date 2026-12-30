# Unified Bar

Unified search, ask, and explicit-confirm capture bar built around a single mounted `<textarea>`. Switches smoothly between a floating bottom bar, a docked 344 px right conversation column, and a collapsed 46 × 46 circular trigger.

```html live
<div style="position:relative;min-height:110px;width:100%">
  <laros-bar position="float" placeholder="Search, ask or save…"></laros-bar>
</div>
```

## Positions & Stages

- **`float` (default):** Bottom-centered bar with an expandable listbox above it for quick navigation results, ask action, and explicit capture preview.
- **`thread`:** Full-height docked sidebar preserving the exact same `<textarea>` node and conversation history.
- **`button`:** Collapsed circular trigger in the bottom-right corner.

Stages inside `float`: `idle`, `results`, `preview` (requires explicit confirmation before calling `adapter.file()`), `saved` (receipt with 1-click Undo), and `answer` (optional source link and `Continue in sidebar ↗`).

## Keyboard Shortcuts

- `Ctrl+K` / `⌘K` — focus and select the input (expanding from `button` or `idle`).
- `ArrowUp` / `ArrowDown` — move the highlighted option row.
- `Enter` — run the active option (or send in `thread` / confirm in `preview`).
- `Shift+Enter` — insert a newline.
- `Ctrl+Enter` / `⌘Enter` — send directly to `adapter.ask()`.
- `Escape` — step back one level (`preview → results → idle → thread → float → button`).

## Properties & Methods

| Member | Kind | Description |
| --- | --- | --- |
| `position` | prop / attr | `'float' \| 'thread' \| 'button'` |
| `adapter` | prop | `LarosBarAdapter` supplying `key`, `context`, `scope`, `results()`, `ask()`, `file()`, and optional `undo()`. |
| `placeholder` | prop / attr | Placeholder text inside the single `<textarea>`. |
| `shortcutHint` | prop / attr | Displayed shortcut label (auto-detected per platform). |
| `focusInput(select?)` | method | Expands and focuses the mounted input. |
| `clearAll()` | method | Wipes per-context drafts, history, receipts, and in-flight requests. |

## Events

| Event | Detail | Description |
| --- | --- | --- |
| `laros-bar-position-change` | `{ position: 'float' \| 'thread' \| 'button' }` | Fired whenever the bar docks, floats, or collapses. |

## Usage

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```
