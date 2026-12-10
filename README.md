# TaskFlow — Smart Task Management Dashboard

A responsive, client-side task management dashboard built with **HTML5, CSS3, and vanilla JavaScript** for a small operations team to track daily assignments, priorities, deadlines, and completion without spreadsheets or paper notes.

## Live Demo

- **GitHub Repository:** https://github.com/soumyams1219/Taskflow
- **Vercel Deployment:** https://taskflow-ivory-zeta.vercel.app/
- **Demo Video:** [Add your 3–5 minute walkthrough video URL]

## Implemented Features

### Dashboard & Analytics

- **Live Summary Cards:** Real-time counts for Total Tasks, Pending, In Progress, and Completed, derived from all tasks and unaffected by active filters.
- **Task Completion Chart:** Circular progress chart displaying the percentage and count of completed tasks.
- **Tasks by Status:** Colourful vertical bar graph showing Pending, In Progress, and Completed tasks.
- **Tasks by Category:** Vertical bar graph showing Work, Study, and Personal task distribution.
- **Interactive Charts:** Clicking a status or category bar applies the corresponding existing task filter.
- **Dynamic Updates:** Analytics automatically refresh when tasks are added, edited, deleted, or updated.

### Task CRUD & Validation

- Create tasks with unique IDs (`crypto.randomUUID()` with fallback).
- Required `title` (trimmed, 3–80 characters), optional `description` (0–300 characters), `category` (`Work`, `Study`, `Personal`), `priority` (`Low`, `Medium`, `High`), required `dueDate`, and `status` (`Pending`, `In Progress`, `Completed`).
- Inline accessible error messages (`role="alert"`, `aria-describedby`) and safe rendering with `textContent`.
- Edit all fields without creating duplicates; cancel editing without modifying stored data.
- Delete confirmation using native `<dialog>` (cancelling or pressing `Esc` preserves the task).
- Quick status switching directly from each task card.

### Search, Combined Filters & Sorting

- Case-insensitive keyword search across `title` and `description`.
- Combined filters by Status, Category, and Priority, plus a Reset Filters control.
- Non-mutating sort by Earliest Due Date or Priority (High to Low).
- Distinct empty states for "no tasks yet" vs. "no matching tasks".

### Overdue Detection & Persistence

- Compares `dueDate` against the local calendar date (`YYYY-MM-DD`) and flags incomplete tasks with an explicit **Overdue** badge.
- Persists tasks in browser `localStorage` (`taskflow_tasks_v1`).
- Handles missing or corrupted JSON safely and reports storage write failures.

### User Experience & Responsive Design

- Modern dark dashboard design with analytics cards.
- Colour-coded vertical charts and completion progress visualization.
- Improved due-date calendar field and calendar icon styling.
- Hover transitions and visible keyboard focus indicators.
- Responsive layouts for mobile, tablet, and desktop.

## Technologies Used

- HTML5
- CSS3 (Grid, Flexbox, CSS custom properties, responsive media queries)
- Vanilla JavaScript (DOM manipulation, events, array methods)
- Browser localStorage
- Git and GitHub
- Vercel

## Project Structure

```text
taskflow/
├── index.html      # Semantic, accessible HTML5 structure and delete dialog
├── css/
│   └── style.css   # Responsive styles, analytics charts and dashboard design
├── js/
│   └── app.js      # CRUD, validation, analytics, search/filter/sort, localStorage
├── assets/         # Dashboard screenshots for test evidence
├── README.md       # Project overview, setup, limitations and test evidence
└── AI-LOG.md       # Log of AI prompts, verification notes and learnings
```

## Local Setup

1. Clone or download this repository.
2. Open `index.html` in a modern browser, or run a static server such as VS Code Live Server.
3. No build step, package installation, or backend server is required.

## Known Limitations

- **Local-only storage:** Tasks are saved in browser `localStorage` for the current browser and origin. They are not shared across team members or devices.
- **Browser data clearing:** Clearing the website's stored site data or using private browsing can remove saved tasks.
- **Storage quota:** Browser storage has limited capacity. If storage is full or unavailable, TaskFlow reports the failure rather than claiming that the data was saved.
- **Native calendar popup:** The date input and calendar icon are styled with CSS, but the calendar popup appearance depends on the browser and operating system.

## Screenshots

- `assets/desktop-dashboard.png` — Desktop view (1280px)
- `assets/mobile-layout.png` — Mobile view (360px)
- `assets/tablet-layout.png` — Tablet view (768px)
- `assets/validation-empty-state.png` — Inline validation or empty state

Update these screenshots with the latest dashboard design if they still show the previous version.

## Acceptance Test Evidence

| Test Case | Expected Result | Local Result | Deployed Result |
| :--- | :--- | :--- | :--- |
| Add valid task | One new task; total increases by 1 | Pass | Pending |
| Blank or short title | Validation shown; no task added | Pass | Pending |
| Edit task | Same ID and count; updated fields visible | Pass | Pending |
| Cancel edit / delete | Original task remains unchanged | Pass | Pending |
| Confirm delete | Task removed; counts updated | Pass | Pending |
| Change status | Correct status and summary counts | Pass | Pending |
| Search mixed case | Matching title or description appears | Pass | Pending |
| Combine filters | Only tasks matching all conditions appear | Pass | Pending |
| Reset filters | All tasks visible again | Pass | Pending |
| Sort by date / priority | Correct ordering; no task lost | Pass | Pending |
| Reload browser | Saved tasks and statuses restored | Pass | Pending |
| Invalid stored JSON | App opens safely with recovery feedback | Pass | Pending |
| Past due date | Overdue shown only for incomplete tasks | Pass | Pending |
| Mobile & keyboard | No horizontal overflow; controls usable | Pass | Pending |
| No matching tasks | Helpful empty state displayed | Pass | Pending |
| Completion chart | Correct completion percentage displayed | Pass | Pending |
| Status and category charts | Correct task distribution displayed | Pass | Pending |
| Interactive charts | Clicking a bar applies the matching filter | Pass | Pending |
| Calendar styling | Date field and calendar icon are visible | Pass | Pending |

**Responsive testing:** Previously tested at 360px, 768px, and 1280px. Keyboard focus, Add Task activation, form navigation, Cancel, and delete dialog operation passed.

---

## Future Improvements

- Backend integration for shared team task management.
- User authentication and role-based access.
- Cloud database storage.
- Team collaboration and task assignment.
- Export task reports.