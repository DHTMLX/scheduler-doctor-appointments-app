// Escape a value for safe interpolation into innerHTML-based markup (DHTMLX
// scheduler templates, the client autocomplete dropdown). Prevents stored XSS
// from client-entered names/contacts being executed in the manager's browser.
export const escapeHtml = value =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
