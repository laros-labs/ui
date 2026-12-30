# Signup & Onboarding

Account creation form paired with a multi-step workspace onboarding flow using `<laros-questionnaire>`.

## Signup 01 — Create Account

```html live block
<div style="display:flex;justify-content:center;padding:1.25rem 0;">
  <div style="width:100%;max-width:400px;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1.5rem;display:flex;flex-direction:column;gap:0.875rem;">
    <div>
      <div style="font-family:var(--font-display);font-size:1.125rem;font-weight:600;color:var(--ink);">Create your account</div>
      <div style="font-size:0.8125rem;color:var(--muted);margin-top:0.25rem;">Start building in under a minute.</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.625rem;">
      <laros-field product="core" label="First name">
        <laros-input product="core" placeholder="Alex"></laros-input>
      </laros-field>
      <laros-field product="core" label="Last name">
        <laros-input product="core" placeholder="Rivera"></laros-input>
      </laros-field>
    </div>
    <laros-field product="core" label="Work email">
      <laros-input product="core" type="email" placeholder="alex@company.com"></laros-input>
    </laros-field>
    <laros-field product="core" label="Password">
      <laros-input product="core" type="password" placeholder="At least 12 characters"></laros-input>
    </laros-field>
    <laros-checkbox product="core" label="I agree to the terms of service" tone="accent"></laros-checkbox>
    <laros-button product="core" variant="primary" label="Create account"></laros-button>
  </div>
</div>
```

## Onboarding Wizard

```html live block
<div style="max-width:540px;margin:0 auto;">
  <laros-questionnaire id="ob-wizard" product="core" title="Workspace Setup"></laros-questionnaire>
</div>

<script type="module">
document.getElementById('ob-wizard').steps = [{"id":"role","prompt":"What best describes your role?","kind":"choice","options":[{"value":"eng","label":"Engineering"},{"value":"design","label":"Product Design"},{"value":"ops","label":"Operations"}],"required":true},{"id":"team","prompt":"Name your workspace","kind":"text","placeholder":"Platform Team","required":true},{"id":"size","prompt":"How many teammates will join?","kind":"choice","options":[{"value":"solo","label":"Just me"},{"value":"small","label":"2–10"},{"value":"org","label":"10+"}],"required":true}]
document.getElementById('ob-wizard').stepIndex = 0
</script>
```

## Components Used

- [`laros-field`](../forms/field.md), [`laros-input`](../forms/input.md), [`laros-checkbox`](../forms/checkbox.md)
- [`laros-button`](../forms/button.md)
- [`laros-questionnaire`](../pickers/questionnaire.md)
