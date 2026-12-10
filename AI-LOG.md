# AI Collaboration Log — TaskFlow

Log of prompts used across the six build stages, design decisions accepted or adjusted, bugs caught, and key takeaways.

## 1. Stage 1 — Plan, Scaffold & Semantic HTML

- **Prompt / Focus:** Designed folder structure, wireframe, data model, and accessible semantic HTML5 (`index.html`) before writing CSS or JS.
- **Changes Accepted / Adjusted:** Added `<dialog>` for delete confirmation, `novalidate` on `<form>` for consistent inline error handling, a skip-to-main link, and removed `aria-live="polite"` from `#task-list` so typing in Search doesn't re-announce all cards.
- **Verification Notes:** Inspected DOM landmarks, label clicks, and `Tab` navigation in browser.
- **What I Learned:** Semantic HTML (`<label for>`, `aria-describedby`, `role="alert"`, native `<dialog>`) provides keyboard and screen-reader behavior out of the box.

## 2. Stage 2 — Responsive CSS Layout

- **Prompt / Focus:** Built mobile-first CSS (`css/style.css`) using CSS custom properties, Flexbox (header and filter bar), CSS Grid (summary cards and task grid), and breakpoints (`768px`, `1280px`).
- **Changes Accepted / Adjusted:** Used `minmax(0, 1fr)` on Grid tracks and `:focus-visible` outlines for keyboard clarity; paired status colors with visible text badges.
- **Verification Notes:** Tested the dashboard using Chrome DevTools at 360px (mobile), 768px (tablet), and 1280px (desktop). The layout displayed correctly at all three widths. No horizontal overflow or overlapping elements were observed. Keyboard accessibility testing also passed: visible focus indicators, Add Task button activation using Enter/Space, form navigation and Cancel using the keyboard, and delete dialog keyboard operation.
- **What I Learned:** CSS Grid `minmax(0, 1fr)` prevents wide content from causing horizontal overflow on narrow viewports. Keyboard accessibility allows users to navigate and operate interactive elements without a mouse. Visible focus indicators help users identify the currently focused element.

## 3. Stage 3 — CRUD Operations & Validation

- **Prompt / Focus:** Implemented Add Task first (form `submit`, `preventDefault()`, `.trim()`, 3–80 character validation, `crypto.randomUUID()`, safe `textContent` rendering), followed by Edit, `<dialog>` Delete confirmation, and card Status updates (`js/app.js`).
- **Changes Accepted / Adjusted:** Used event delegation on `#task-list` instead of per-card listeners and reset edit mode if the currently edited task is deleted.
- **Verification Notes:** Tested Add, Edit, Cancel Edit, Delete Confirm/Cancel, and card Status updates in browser.
- **What I Learned:** Using `textContent` instead of `innerHTML` prevents XSS, and keeping one `tasks` array as the source of truth keeps DOM and counters in sync.

## 4. Stage 4 — Search, Combined Filters, Sort & Overdue Detection

- **Prompt / Focus:** Combined case-insensitive search (`title` and `description`) with status/category/priority filters, non-mutating sorting, local-date overdue detection, and empty states.
- **Changes Accepted / Adjusted:** Computed local calendar date via `getFullYear()`, `getMonth() + 1`, and `getDate()` instead of `toISOString().slice(0, 10)` to avoid UTC timezone drift; derived `visibleTasks` without mutating `tasks`.
- **Verification Notes:** Tested all 5 Stage 4 cases (overdue badge on incomplete tasks only, mixed-case search, combined filters with full summary counts, empty state + clear filters, and sorting).
- **What I Learned:** `Array.prototype.sort()` mutates in place, so copying (`[...list]`) before sorting protects the source array.

## 5. Stage 5 — `localStorage` Persistence & Error Recovery

- **Prompt / Focus:** Added `saveTasks()`, `loadTasks()`, schema validation (`isValidStoredTask`), `try/catch` error handling, and `persistAndNotify()`.
- **Changes Accepted / Adjusted:** Added shape/field validation after `JSON.parse()` so malformed entries are skipped cleanly, and reported storage failures without falsely claiming a save succeeded.
- **Verification Notes:** Tested that saved tasks and statuses were restored after browser reload, corrupted JSON was handled safely with recovery feedback, and storage write failures displayed appropriate feedback.
- **What I Learned:** `JSON.parse()` only validates JSON syntax, not data shape; checking `Array.isArray()` and each field protects startup rendering.

## 6. Stage 6 — GitHub, Deployment & Final Documentation

- **Prompt / Focus:** Prepared the project for public submission, reviewed README.md and AI-LOG.md, published the source code to GitHub, deployed TaskFlow, and documented the project.
- **Changes Accepted / Adjusted:** Added project documentation, screenshots, setup instructions, known limitations, and acceptance test evidence. Later enhanced the dashboard with analytics charts and improved visual styling while preserving existing functionality.
- **Verification Notes:**
  - GitHub repository: https://github.com/soumyams1219/Taskflow
  - Vercel deployment: https://taskflow-ivory-zeta.vercel.app/
  - Verified the dashboard enhancements in the browser.
  - Confirmed the analytics charts and interactive chart filtering work.
  - Confirmed the calendar field and icon styling are visible.
  - Confirmed existing task management functionality remains working.
  - Demo video: [Add video URL]
- **What I Learned:** Learned how to publish a frontend project using GitHub, deploy a static website, document a project professionally, and enhance an existing application without breaking its original functionality.

## 7. Dashboard Analytics Enhancement

- **Prompt / Focus:** Redesigned the TaskFlow dashboard with visual charts and a more interactive user experience while preserving existing functionality.
- **Changes Accepted / Adjusted:**
  - Added a circular task completion progress chart.
  - Added a vertical bar graph for Pending, In Progress, and Completed tasks.
  - Added a vertical bar graph for Work, Study, and Personal categories.
  - Connected chart bars to existing status and category filters.
  - Added colourful chart bars, analytics cards, hover effects, and responsive layouts.
  - Improved the due-date calendar field with a contrasting background, visible calendar icon, and focus styling.
  - Used the existing task array as the source of truth for chart calculations.
- **Verification Notes:** Confirmed that the charts display task counts and completion percentages, update when tasks change, and allow users to filter tasks by clicking chart bars. Tested the updated dashboard in the browser and confirmed that the existing CRUD, validation, search, filters, sorting, and localStorage functionality remained working.
- **What I Learned:** Learned how to create data-driven visualizations using JavaScript and CSS, update charts dynamically from application state, connect chart interactions to existing filters, and improve dashboard usability without introducing an external chart library.