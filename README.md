# Student Task & Study Planner (Kanban Board)

A responsive, zero-dependency Kanban study planner built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. Designed for organizing coursework, coding practice, and project milestones with persistent browser `localStorage`, drag-and-drop workflow, live search/priority filtering, dark mode, and JSON backup export.

---

## Photographs

### Kanban Board — Light Mode
![Study Kanban Board Light Mode](screenshots/board-light.png)

### Kanban Board — Dark Mode
![Study Kanban Board Dark Mode](screenshots/board-dark.png)

---

## Features

- **3-Column Kanban Workflow:** Organize tasks across **To Do** (`todo`), **In Progress** (`in_progress`), and **Done** (`done`).
- **Dual Movement Controls:** Move cards between columns using either **HTML5 Drag-and-Drop** or accessible **← / → arrow buttons** (useful on mobile/touchscreens and keyboard navigation).
- **Live Progress Tracking:** Calculates completion percentage (`doneCount / total`) and updates the progress bar and per-column counters on every change.
- **Instant Search & Priority Filtering:** Filters cards in real time across both task `title` and `subject`, combined with a `High` / `Medium` / `Low` priority dropdown.
- **Sample Data Seeder:** One-click **Load Sample Tasks** button inserts 3 starter study tasks across the columns.
- **Persistent Light/Dark Mode:** Toggles a `dark` CSS class on `<body>` and saves preference in `localStorage`.
- **One-Click JSON Export:** Downloads your complete task board as `study-tasks.json` using the browser `Blob` API.

---

## Architecture & How It Works

This project runs **100% client-side** with no backend server, build step, or npm packages required:

1. **State & Persistence (`app.js`):**
   - Tasks are stored as a JSON array in `localStorage` under `study_kanban_tasks_v1`.
   - Theme preference (`"light"` or `"dark"`) is stored under `study_kanban_theme_v1`.
   - Each task object follows this structure:
     ```json
     {
       "id": "1733230000000-a1b2c3",
       "title": "Review Binary Trees & Recursion",
       "subject": "DSA",
       "priority": "High",
       "dueDate": "2026-12-06",
       "status": "todo"
     }
     ```
2. **Rendering & XSS Safety (`renderBoard()`):**
   - Calls `updateProgress()`, filters `tasks` via `getFilteredTasks()`, and renders each column's cards while escaping user-provided strings with `escapeHtml()`.
3. **Event Handling:**
   - Form submission prepends new tasks (`tasks.unshift(...)`) into `todo`.
   - Event delegation on `document` handles `data-delete` and `data-move` (`dir = -1` or `+1`) buttons.
   - Drag events (`dragstart`, `dragover`, `dragleave`, `drop`) update `task.status` based on the target column's `data-status` attribute.

---

## Project Structure

```text
study-kanban-board/
├── index.html               # Semantic HTML5 layout (header, progress bar, form, filters, 3 columns)
├── style.css                # Responsive CSS Grid/Flexbox layout & CSS custom properties for dark mode
├── app.js                   # State management, localStorage persistence, drag-and-drop, and JSON export
├── screenshots/
│   ├── board-light.png      # Light theme screenshot
│   └── board-dark.png       # Dark theme screenshot
└── README.md
```

---

## Prerequisites

- Any modern web browser (Chrome, Safari, Firefox, Edge).
- *(Optional)* Python 3 (`python3 -m http.server`) if you want to serve over `http://127.0.0.1` instead of `file://` (recommended so `localStorage` stays isolated to a clean localhost origin).

---

## Step-by-Step Implementation & Local Setup

### 1. Navigate to the project directory
```bash
cd study-kanban-board
```

### 2. Serve locally (recommended)
```bash
python3 -m http.server 8000
```
Then open **`http://127.0.0.1:8000`** in your browser.

*(Alternatively, double-click `index.html` or run `open index.html` on macOS to open it directly.)*

---

## Testing Guide (Manual & Browser Console Verification)

Because this is a pure frontend static app with zero dependencies, testing focuses on interactive UI flows and `localStorage` verification:

### A. Interactive UI Checklist
1. **Seed Sample Tasks:** Click **Load Sample Tasks** in the top bar. Confirm 3 cards appear across **To Do**, **In Progress**, and **Done**, and the progress bar reads `1 of 3 tasks completed (33%)`.
2. **Add a Task:** Fill in title (`Practice SQL Joins`), subject (`DBMS`), priority (`High`), and a due date, then click **Add Task**. Confirm it appears at the top of **To Do** and the progress bar updates to `25%` (`1 of 4`).
3. **Move Cards (Drag-and-Drop + Buttons):**
   - Drag a card from **To Do** and drop it onto **In Progress**.
   - Click the `→` button on an **In Progress** card to move it to **Done**, and watch the completion percentage increase.
4. **Search & Priority Filter:** Type `DSA` in the search box and change the priority dropdown to `High` — confirm non-matching cards hide without deleting anything from state. Clear the filters to restore all cards.
5. **Persistence Across Reload:** Refresh the browser tab (`Cmd+R` / `Ctrl+R`). Confirm all tasks and their column positions remain intact.
6. **Dark Mode & JSON Export:** Click **Dark Mode**, reload to verify theme persistence, and click **Export JSON** to confirm `study-tasks.json` downloads with valid JSON.
7. **Delete Task:** Click **Delete** on a card and confirm it is removed from both the board and `localStorage`.

### B. Inspecting State in Browser DevTools Console
Open DevTools (`Cmd+Option+I` on macOS / `F12` on Windows/Linux) → **Console**, and run:
```javascript
// Inspect saved tasks
JSON.parse(localStorage.getItem("study_kanban_tasks_v1"))

// Inspect saved theme
localStorage.getItem("study_kanban_theme_v1")

// Reset board completely if needed
localStorage.removeItem("study_kanban_tasks_v1");
location.reload();
```
