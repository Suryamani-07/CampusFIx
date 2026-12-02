# CampusFix — Campus Issue Reporting & Tracking System

**CampusFix** is a 3rd-semester societal project prototype built with **HTML5, CSS3, and Vanilla JavaScript** using browser **LocalStorage** for demonstration persistence.

> **Prototype Disclaimer:** This application is a college project prototype using sample demonstration data. It does not integrate with official college systems, does not use fake authentication/security claims, and does not include live GPS, payments, or AI classification. Actual campus maintenance remains the responsibility of campus staff.

---

## Core Workflow (`Report → Review → Update → Learn`)

1. **Report:** Students submit a maintenance issue with category, building, floor, room, description, and optional photo preview.
2. **Review:** Authorized demo staff inspect incoming complaints in a structured, filterable queue.
3. **Update:** Staff update status (`Submitted → Under Review → In Progress → Resolved`) and add remarks, which immediately reflect in student tracking.
4. **Learn:** Built-in analytics display counts by status, category, and building alongside student usability feedback (1–5 rating).

---

## Implemented Modules

| Module | File(s) | Purpose |
| :--- | :--- | :--- |
| **1. Home** | `js/views/dashboard.js` | Greeting, one-tap category start, recent reports, a "campus right now" summary, report ID lookup |
| **2. Report an issue** | `js/views/reportForm.js` | Guided 3-step flow (What → Where → Details) with a live summary, photo drop zone, and a confirmation with a copyable Report ID (`CF-YYYY-XXX`) |
| **3. My Reports** | `js/views/myReports.js` | Search and status filters; each report expands to show its timeline, staff note and photo |
| **4. Staff queue** | `js/views/staffAdmin.js` | Filterable queue with a detail panel (a drawer on small screens) to change status and leave a note for the student |
| **5. Insights** | `js/views/analytics.js` | Plain-language summary, key figures, status bar, category and building charts |
| **6. Feedback** | `js/views/feedback.js` | 1–5 ease-of-use rating, average score, distribution and recent comments |

---

## Design ("Quad")

- **Palette:** deep evergreen on cool porcelain, with brass reserved for small moments (focus ring, active tab, the success check). A matching dark theme follows the system setting and can be switched from the top bar.
- **Type:** Fraunces for headings and large numbers, Manrope for everything else. Both are stored in `fonts/` (SIL Open Font License), so the app works offline and from `file://`.
- **Navigation:** a floating pill menu on desktop, a bottom tab bar on phones. Staff pages live behind "Staff desk", with their own Queue and Insights tabs.
- **Accessibility:** visible keyboard focus, focus kept inside dialogs and the drawer (Escape closes them), real radio inputs behind every tile, and all motion turned off under "reduce motion".

---

## Project Structure

```text
CampusFix/
├── index.html               # App shell: top nav, staff bar, mobile tab bar, modal, drawer, toasts
├── README.md
├── fonts/                   # Fraunces + Manrope variable fonts and their licences
├── css/
│   ├── variables.css        # Design tokens, light and dark themes
│   ├── base.css             # Font faces, reset, type, focus, reduced motion
│   ├── layout.css           # Navigation, page container, breakpoints
│   └── components.css       # Buttons, tiles, report flow, lists, timeline, charts, dialogs
└── js/
    ├── data.js              # Categories (with icons), buildings, floors, statuses, sample data
    ├── storage.js           # LocalStorage CRUD, Report ID generator, metrics, reset
    ├── utils.js             # Escaping, dates, status chips, timeline, toasts, modal/drawer focus handling
    ├── charts.js            # Status strip and horizontal bar charts (no dependencies)
    ├── app.js               # Hash router, navigation state, theme toggle
    └── views/               # One file per page (see table above)
```

---

## How to Run Locally

Because CampusFix uses clean standard scripts with zero external dependencies or build steps, you can run it in either of two ways:

### Option 1: Direct Browser Open
1. Open the `CampusFix` folder.
2. Double-click `index.html` to launch it directly in Chrome, Edge, or Firefox.

### Option 2: Local Development Server (Recommended for Demos)
Run any static server in the `CampusFix` folder:

```bash
# Using Python
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

---

## Alignment Note (PPT vs. Prototype Implementation)

- **Storage Layer:** The project presentation proposed Firebase Firestore as a future/cloud database option while confirming the final stack with faculty. For this local college prototype, **LocalStorage** is used so the entire MVP runs offline with zero external API keys or paid services, while keeping the same shared data model between Student and Staff views.
- **Team Members (3rd Semester):** Krishnangshu Bhowmik (026), Sanyam Deeptmurty (047), Shishir Verma (049), Suryamani (054).
