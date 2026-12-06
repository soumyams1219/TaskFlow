# TaskFlow — Smart Task Management Dashboard

A responsive, client-side task management dashboard built with **HTML5, CSS3, and vanilla JavaScript** for a small operations team to track daily assignments, priorities, deadlines, and completion without spreadsheets or paper notes.

## Live Demo
- **Deployed URL:** https://github.com/soumyams1219/Taskflow
- **Demo Video:** *(Add link to your 3–5 minute walkthrough video)*

## Implemented Features
- **Live Summary Cards:** Real-time counts for `Total Tasks`, `Pending`, `In Progress`, and `Completed` derived from all tasks (unaffected by active filters).
- **Task CRUD & Validation:**
  - Create tasks with unique IDs (`crypto.randomUUID()` with fallback).
  - Required `title` (trimmed, 3–80 chars), optional `description` (0–300 chars), `category` (`Work`, `Study`, `Personal`), `priority` (`Low`, `Medium`, `High`), required `dueDate`, and `status` (`Pending`, `In Progress`, `Completed`).
  - Inline accessible error messages (`role="alert"`, `aria-describedby`) and safe rendering with `textContent`.
  - Edit all fields without creating duplicates; cancel editing without modifying stored data.
  - Delete confirmation using native `<dialog>` (cancelling or pressing `Esc` preserves the task).
  - Quick status switching directly from each task card.
- **Search, Combined Filters & Sorting:**
  - Case-insensitive keyword search across `title` and `description`.
  - Combined filters by `Status`, `Category`, and `Priority`, plus a `Reset Filters` control.
  - Non-mutating sort by `Earliest Due Date` or `Priority (High to Low)`.
  - Distinct empty states for "no tasks yet" vs. "no matching tasks".
- **Overdue Detection & Persistence:**
  - Compares `dueDate` against local calendar date (`YYYY-MM-DD`) and flags incomplete tasks with an explicit **`Overdue`** badge.
  - Persists tasks in `localStorage` (`taskflow_tasks_v1`), handles missing/corrupted JSON safely, and reports storage write failures honestly.

## Project Structure
```text
taskflow/
├── index.html      # Semantic, accessible HTML5 structure and delete <dialog>
├── css/
│   └── style.css   # Mobile-first CSS variables, Grid, Flexbox, 360/768/1280px breakpoints
├── js/
│   └── app.js      # State array, CRUD, validation, search/filter/sort, localStorage
├── assets/         # Dashboard screenshots for test evidence
├── README.md       # Project overview, setup, limitations & test evidence
└── AI-LOG.md       # Log of AI prompts, verification notes & learnings
```

## Local Setup
1. Clone or download this repository.
2. Open `index.html` in any modern browser (or run a static server such as VS Code Live Server).
3. No build step, package installation, or backend server is required.

## Known Limitations
- **Local-only storage:** Tasks are saved in browser `localStorage` for the current browser and origin. They are not shared across team members or devices.
- **Browser data clearing:** Clearing the website's stored site data or using private browsing can remove saved tasks.
- **Storage quota:** Browser storage has limited capacity. If storage is full or unavailable, TaskFlow reports the failure rather than claiming that the data was saved.

## Screenshots

- `assets/desktop-dashboard.png` — Desktop view (`1280px`)
- `assets/mobile-layout.png` — Mobile view (`360px`)
- `assets/tablet-layout.png` — Tablet view (`768px`)
- `assets/validation-empty-state.png` — Inline validation or empty state

## Acceptance Test Evidence

| Test Case | Expected Result | Local Result | Deployed URL Result | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Add valid task | One new task; total increases by 1 | Pass | Pending deploy | Verified card rendering & count update |
| Blank or short title | Validation shown; no task added | Pass | Pending deploy | Tested whitespace-only title (`"   "`) and two-character title (`"ab"`). Both displayed validation errors and prevented task creation. |
| Edit task | Same ID and count; updated fields visible | Pass | Pending deploy | Verified in-place update |
| Cancel edit / delete | Original task remains unchanged | Pass | Pending deploy | Verified form cancel & `<dialog>` cancel |
| Confirm delete | Task removed; counts updated | Pass | Pending deploy | Verified task removal & count decrement |
| Change status | Correct status and summary counts | Pass | Pending deploy | Verified card dropdown updates counts |
| Search mixed case | Matching title or description appears | Pass | Pending deploy | Verified case-insensitive search |
| Combine filters | Only tasks matching all conditions appear | Pass | Pending deploy | Summary cards still reflect all tasks |
| Reset filters | All tasks visible again | Pass | Pending deploy | Verified `Reset Filters` & `Clear Filters` |
| Sort by date / priority | Correct ordering; no task lost | Pass | Pending deploy | Verified non-mutating sort |
| Reload browser | Saved tasks and statuses restored | Pass | Pending deploy | Verified `localStorage` restore on reload |
| Invalid stored JSON | App opens safely with recovery feedback | Pass | Pending deploy | Verified corrupted JSON warning banner |
| Past due date | Overdue shown only for incomplete tasks | Pass | Pending deploy | Verified local date comparison |
| Mobile & keyboard | No horizontal overflow; controls usable | Pass | Pending deploy | Tested at 360px, 768px and 1280px. Keyboard focus, Add Task activation, form navigation, Cancel and delete dialog operation all passed. |
| No matching tasks | Helpful empty state displayed | Pass | Pending deploy | Verified empty state + `Clear Filters` |
