# Settings 01

Tabbed workspace settings layout covering profile fields, notification toggles, density preferences, and a destructive danger zone with confirmation dialog.

```html live block
<div style="display:flex;flex-direction:column;gap:1.25rem;max-width:720px;margin:0 auto;">
  <header style="padding-bottom:0.75rem;border-bottom:1px solid var(--rule);">
    <div style="font-family:var(--font-display);font-size:1.125rem;font-weight:600;color:var(--ink);">Workspace Settings</div>
    <div style="font-size:0.8125rem;color:var(--muted);margin-top:0.25rem;">Manage your profile, notifications, and workspace defaults.</div>
  </header>

  <laros-tabs id="s1-tabs" product="core" label="Settings sections"></laros-tabs>

  <section style="display:flex;flex-direction:column;gap:0.875rem;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1.25rem;">
    <div style="font-family:var(--font-display);font-size:0.9375rem;font-weight:600;color:var(--ink);">Profile</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.75rem;">
      <laros-field product="core" label="Display Name">
        <laros-input product="core" value="Alex Rivera"></laros-input>
      </laros-field>
      <laros-field product="core" label="Role">
        <laros-select id="s1-role" product="core" placeholder="Select role"></laros-select>
      </laros-field>
    </div>
    <laros-field product="core" label="Bio">
      <laros-textarea product="core" rows="3" placeholder="Tell teammates what you work on."></laros-textarea>
    </laros-field>
    <div style="display:flex;justify-content:flex-end;gap:0.5rem;">
      <laros-button product="core" variant="outline" size="sm" label="Cancel"></laros-button>
      <laros-button product="core" variant="primary" size="sm" label="Save changes"></laros-button>
    </div>
  </section>

  <section style="display:flex;flex-direction:column;gap:0.75rem;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1.25rem;">
    <div style="font-family:var(--font-display);font-size:0.9375rem;font-weight:600;color:var(--ink);">Notifications &amp; Density</div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:0.375rem 0;">
      <div>
        <div style="font-size:0.875rem;font-weight:500;color:var(--ink);">Release digests</div>
        <div style="font-size:0.75rem;color:var(--muted);">Weekly summary of shipped changes.</div>
      </div>
      <laros-switch product="core" tone="accent" checked></laros-switch>
    </div>
    <laros-separator product="core"></laros-separator>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:0.375rem 0;">
      <div>
        <div style="font-size:0.875rem;font-weight:500;color:var(--ink);">Security alerts</div>
        <div style="font-size:0.75rem;color:var(--muted);">Notify immediately on new sign-in locations.</div>
      </div>
      <laros-switch product="core" tone="accent" checked></laros-switch>
    </div>
    <laros-separator product="core"></laros-separator>
    <laros-radio-group id="s1-density" product="core" label="Interface density" value="comfortable"></laros-radio-group>
  </section>

  <section style="display:flex;flex-direction:column;gap:0.75rem;">
    <laros-alert product="core" variant="destructive" title="Danger Zone" description="Deleting this workspace permanently removes all projects and cannot be undone."></laros-alert>
    <div style="display:flex;justify-content:flex-end;">
      <laros-button product="core" variant="destructive" size="sm" label="Delete workspace" data-laros-open="s1-confirm"></laros-button>
    </div>
    <laros-alert-dialog id="s1-confirm" product="core" title="Delete workspace?" description="This permanently removes all workspace projects and settings." confirm-label="Delete" cancel-label="Cancel"></laros-alert-dialog>
  </section>
</div>

<script type="module">
document.getElementById('s1-tabs').items = [{"id":"general","label":"General"},{"id":"notifications","label":"Notifications"},{"id":"billing","label":"Billing"},{"id":"members","label":"Members"}]
document.getElementById('s1-tabs').value = "general"
document.getElementById('s1-role').items = [{"value":"owner","label":"Owner"},{"value":"admin","label":"Admin"},{"value":"editor","label":"Editor"},{"value":"viewer","label":"Viewer"}]
document.getElementById('s1-density').items = [{"value":"compact","label":"Compact"},{"value":"comfortable","label":"Comfortable"},{"value":"spacious","label":"Spacious"}]
</script>
```

## Components Used

- [`laros-tabs`](../chrome.md)
- [`laros-field`](../forms/field.md), [`laros-input`](../forms/input.md), [`laros-textarea`](../forms/textarea.md), [`laros-select`](../pickers/select.md)
- [`laros-switch`](../forms/switch.md), [`laros-radio-group`](../forms/radio-group.md)
- [`laros-alert`](../display/alert.md), [`laros-alert-dialog`](../overlays/alert-dialog.md)
