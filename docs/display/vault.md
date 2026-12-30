# Vault Switcher

Grouped hierarchical switcher for navigating top-level spaces and child scopes with collapsible parent headers, optional flat mode, and status icons.

```html live
<laros-vault id="demo-vault" style="max-width:260px"></laros-vault>
<script type="module">
el.groups = [
  {
    id: 'product',
    name: 'Product',
    badge: 'P',
    color: 'var(--color-work-fill)',
    children: [
      { id: 'eng', name: 'Engineering', icons: ['code', 'git-pull-request'] },
      { id: 'design', name: 'Design' }
    ]
  },
  { id: 'notes', name: 'Field Notes', children: [] }
]
</script>
```

## Properties

| Property | Attribute | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `groups` | — | `readonly LarosVaultGroup[]` | `[]` | Grouped entries with optional nested children, badges, and icon names. |
| `selectedVaultId` | `selected-vault-id` | `string \| null` | `null` | Currently active parent identifier (`null` means all items). |
| `selectedChildId` | `selected-child-id` | `string \| null` | `null` | Currently active child identifier. |
| `open` | `open` | `boolean` | `false` | Controls whether the dropdown list is expanded. |
| `flat` | `flat` | `boolean` | `false` | Renders children unindented without parent headers or the All option. |
| `allLabel` | `all-label` | `string` | `'All Vaults'` | Label shown when no specific scope is selected. |

## Events

| Event | Detail | Description |
| --- | --- | --- |
| `laros-vault-open-change` | `{ open: boolean }` | Fired when the dropdown opens or closes. |
| `laros-vault-select` | `{ vaultId: string \| null, childId: string \| null }` | Fired when the user picks a parent, child, or All option. |

## Usage

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```
