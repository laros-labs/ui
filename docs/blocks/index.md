# Blocks

Copy-paste, production-ready page layouts built directly from `@laros/ui` Web Components — zero React, zero gradients, zero drop shadows, and full Light/Dark parity out of the box.

## Setup

Import the stylesheets once in your app entry and register the primitives (add `@laros/ui/charts` only on routes that render `<laros-echart>`):

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosPrimitives } from '@laros/ui/primitives'
// Optional: heavy-duty charts (Apache ECharts)
import { registerLarosCharts } from '@laros/ui/charts'

registerLarosPrimitives()
registerLarosCharts()
```

Every block below renders live on this site and can be copied verbatim into any HTML, Astro, Lit, Svelte, Vue, or React page.

## Directory

| Block | Layout | Key Components |
| --- | --- | --- |
| [Dashboard 01](./dashboard-01.md) | App shell + KPI strip + area chart + data table | `laros-sidebar`, `laros-stat-grid`, `laros-chart`, `laros-data-table` |
| [Analytics 01](./analytics-01.md) | Sparkline KPIs + dual-axis EChart + donut + heatmap | `laros-stat-grid`, `laros-echart`, `laros-chart`, `laros-heatmap` |
| [Authentication (Login)](./login-01.md) | Centered card, split-screen login, and 2FA OTP | `laros-field`, `laros-input`, `laros-checkbox`, `laros-input-otp` |
| [Signup & Onboarding](./signup-01.md) | Account creation form and multi-step setup wizard | `laros-field`, `laros-input`, `laros-questionnaire` |
| [Settings 01](./settings-01.md) | Tabbed workspace profile, switches, theme & danger zone | `laros-tabs`, `laros-switch`, `laros-radio-group`, `laros-alert` |
| [Sidebar 01](./sidebar-01.md) | Collapsible nav rail, command palette & activity feed | `laros-sidebar`, `laros-command`, `laros-scroll-area`, `laros-item` |
| [AI Chat 01](./chat-01.md) | Assistant thread, model picker, reasoning trace & composer | `laros-message-scroller`, `laros-trace`, `laros-textarea`, `laros-select` |
| [Calendar & Schedule 01](./calendar-01.md) | Split month calendar, date picker & agenda list | `laros-calendar`, `laros-date-picker`, `laros-item`, `laros-badge` |
