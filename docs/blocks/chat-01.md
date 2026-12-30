# AI Chat 01

Domain-neutral assistant interface combining a model selector, live message stream, expandable reasoning trace, and flat message composer.

```html live block
<div style="display:flex;flex-direction:column;gap:0.875rem;max-width:720px;margin:0 auto;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1rem;">
  <header style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;padding-bottom:0.625rem;border-bottom:1px solid var(--rule);">
    <div style="display:flex;align-items:center;gap:0.5rem;">
      <div style="font-family:var(--font-display);font-size:0.9375rem;font-weight:600;color:var(--ink);">Assistant</div>
      <laros-badge product="core" variant="success" label="Ready"></laros-badge>
    </div>
    <div style="width:180px;">
      <laros-select id="ch-model" product="core" placeholder="Select model"></laros-select>
    </div>
  </header>

  <laros-message-scroller id="ch-messages" product="core" auto-scroll></laros-message-scroller>

  <laros-trace id="ch-trace" product="core" summary="Tool trace (3 steps · 412 ms)"></laros-trace>

  <div style="display:flex;flex-direction:column;gap:0.5rem;padding-top:0.625rem;border-top:1px solid var(--rule);">
    <laros-textarea product="core" rows="2" placeholder="Ask a follow-up question…"></laros-textarea>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
      <span style="font-family:var(--font-mono);font-size:0.6875rem;color:var(--muted);">Shift + Enter for new line</span>
      <laros-button product="core" variant="primary" size="sm" label="Send"></laros-button>
    </div>
  </div>
</div>

<script type="module">
document.getElementById('ch-model').items = [{"value":"fast","label":"Fast (Low latency)"},{"value":"balanced","label":"Balanced"},{"value":"reasoning","label":"Deep Reasoning"}]
document.getElementById('ch-messages').messages = [{"role":"user","author":"You","timestamp":"10:12","text":"Summarize the bundle impact of moving charts to @unovis/ts."},{"role":"assistant","author":"Assistant","timestamp":"10:12","text":"Core primitives add ~52 KB gzipped via granular @unovis/ts subpaths. Heavy ECharts views stay isolated in @laros/ui/charts (zero bytes unless imported).","status":"done"},{"role":"user","author":"You","timestamp":"10:13","text":"Does the embed bundle stay under budget?"},{"role":"assistant","author":"Assistant","timestamp":"10:13","text":"Yes — embed output stays at 30.3 KB out of the 35.8 KB limit.","status":"done"}]
document.getElementById('ch-trace').steps = [{"id":"1","title":"Inspect package exports","detail":"packages/ui/package.json","status":"done","durationMs":68},{"id":"2","title":"Check bundle gate","detail":"embed 30,280 / 35,840 bytes","status":"done","durationMs":214},{"id":"3","title":"Draft summary","detail":"Completed cleanly","status":"done","durationMs":130}]
</script>
```

## Components Used

- [`laros-select`](../pickers/select.md), [`laros-badge`](../display/badge.md)
- [`laros-message-scroller`](../display/message-scroller.md), [`laros-trace`](../display/trace.md)
- [`laros-textarea`](../forms/textarea.md), [`laros-button`](../forms/button.md)
