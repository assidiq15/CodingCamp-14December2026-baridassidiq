# Technical Standards — Dayflow

## Mandatory stack
- HTML for page structure.
- CSS for all visual styling.
- Vanilla JavaScript for all behavior.
- Browser Local Storage API for client-side persistence.
- No React, Vue, Angular, build step, package manager, or backend server.

## Browser support
Target current versions of Chrome, Firefox, Edge, and Safari. Use standard browser APIs and responsive CSS.

## Storage
Use namespaced, versioned Local Storage keys:
- `dayflow.tasks.v1`
- `dayflow.links.v1`
- `dayflow.name.v1`
- `dayflow.theme.v1`

Handle invalid stored JSON and storage failures gracefully. Do not store secrets or personal sensitive information.

## Code quality
- Keep JavaScript in `js/script.js` only.
- Keep CSS in `css/style.css` only.
- Use semantic HTML and accessible labels.
- Prefer small functions with clear names.
- Validate user-entered URLs and only allow HTTP/HTTPS links.
- Do not inject user-provided text with `innerHTML`; use `textContent` or DOM methods.
- Keep the project deployable as a static GitHub Pages site.
