# Authentication (Login)

Three copy-paste authentication blocks inspired by shadcn/ui `login-01`, `login-02`, and `otp-01`: centered sign-in card, split-screen layout, and masked 2FA verification.

## Login 01 — Centered Card

```html live block
<div style="display:flex;justify-content:center;padding:1.5rem 0;">
  <div style="width:100%;max-width:360px;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1.5rem;display:flex;flex-direction:column;gap:1rem;">
    <div>
      <div style="font-family:var(--font-display);font-size:1.125rem;font-weight:600;color:var(--ink);">Sign in</div>
      <div style="font-size:0.8125rem;color:var(--muted);margin-top:0.25rem;">Enter your email below to access your workspace.</div>
    </div>
    <laros-field product="core" label="Email">
      <laros-input product="core" type="email" placeholder="alex@acme.dev"></laros-input>
    </laros-field>
    <laros-field product="core" label="Password">
      <laros-input product="core" type="password" placeholder="••••••••"></laros-input>
    </laros-field>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
      <laros-checkbox product="core" label="Remember me" tone="accent"></laros-checkbox>
      <a href="#" style="font-size:0.75rem;color:var(--muted);">Forgot password?</a>
    </div>
    <laros-button product="core" variant="primary" label="Sign in"></laros-button>
    <laros-separator product="core"></laros-separator>
    <laros-button product="core" variant="outline" label="Continue with SSO"></laros-button>
    <div style="font-size:0.75rem;color:var(--muted);text-align:center;">
      No account yet? <a href="#" style="color:var(--ink);font-weight:500;">Create one</a>
    </div>
  </div>
</div>
```

## Login 02 — Split Panel

```html live block
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));border:1px solid var(--rule);border-radius:var(--radius-card);overflow:hidden;background:var(--window);">
  <div style="padding:2rem;display:flex;flex-direction:column;justify-content:center;gap:1rem;">
    <div>
      <div style="font-family:var(--font-mono);font-size:0.6875rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);">Acme Cloud</div>
      <div style="font-family:var(--font-display);font-size:1.25rem;font-weight:600;color:var(--ink);margin-top:0.25rem;">Welcome back</div>
    </div>
    <laros-field product="core" label="Work Email">
      <laros-input product="core" type="email" placeholder="you@company.com"></laros-input>
    </laros-field>
    <laros-field product="core" label="Password">
      <laros-input product="core" type="password" placeholder="Enter password"></laros-input>
    </laros-field>
    <laros-button product="core" variant="primary" label="Sign in to workspace"></laros-button>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
      <laros-button product="core" variant="outline" size="sm" label="GitHub"></laros-button>
      <laros-button product="core" variant="outline" size="sm" label="Google"></laros-button>
    </div>
  </div>
  <div style="padding:2rem;background:var(--item);border-left:1px solid var(--rule);display:flex;flex-direction:column;justify-content:space-between;gap:1.5rem;">
    <div style="display:flex;gap:0.5rem;align-items:center;">
      <laros-badge product="core" variant="accent" label="v2.4"></laros-badge>
      <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--muted);">SOC 2 Type II</span>
    </div>
    <blockquote style="margin:0;font-size:0.9375rem;line-height:1.5;color:var(--ink);">
      “Replacing our scattered dashboards with a single flat design system cut front-end maintenance in half.”
    </blockquote>
    <div style="display:flex;align-items:center;gap:0.625rem;">
      <laros-avatar product="core" fallback="PN" size="sm"></laros-avatar>
      <div>
        <div style="font-size:0.8125rem;font-weight:600;color:var(--ink);">Priya Nair</div>
        <div style="font-size:0.75rem;color:var(--muted);">VP Engineering, Northwind</div>
      </div>
    </div>
  </div>
</div>
```

## Two-Factor OTP Verification

```html live block
<div style="display:flex;justify-content:center;padding:1.25rem 0;">
  <div style="width:100%;max-width:360px;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1.5rem;display:flex;flex-direction:column;gap:1rem;align-items:center;text-align:center;">
    <div>
      <div style="font-family:var(--font-display);font-size:1.125rem;font-weight:600;color:var(--ink);">Verify your identity</div>
      <div style="font-size:0.8125rem;color:var(--muted);margin-top:0.25rem;">Enter the 6-digit code from your authenticator app.</div>
    </div>
    <laros-input-otp product="core" length="6" mask></laros-input-otp>
    <div style="width:100%;display:flex;flex-direction:column;gap:0.5rem;">
      <laros-button product="core" variant="primary" label="Verify code"></laros-button>
      <laros-button product="core" variant="ghost" size="sm" label="Send a new code"></laros-button>
    </div>
  </div>
</div>
```

## Components Used

- [`laros-field`](../forms/field.md), [`laros-input`](../forms/input.md), [`laros-checkbox`](../forms/checkbox.md)
- [`laros-input-otp`](../forms/input-otp.md)
- [`laros-button`](../forms/button.md), [`laros-separator`](../display/separator.md)
- [`laros-avatar`](../display/avatar.md), [`laros-badge`](../display/badge.md)
