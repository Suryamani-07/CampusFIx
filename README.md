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
| **1. Landing / Dashboard** | `js/views/dashboard.js` | Summary KPIs (Total, Open, In-Progress, Resolved), workflow overview, recent complaints, Quick Report CTA |
| **2. Student Portal** | `js/views/reportForm.js` | Issue submission form with validation, optional image upload preview, unique Report ID (`CF-YYYY-XXX`), confirmation card |
| **3. My Reports** | `js/views/myReports.js` | Search by Report ID, status filter, 4-stage visual status timeline, staff remarks, photo preview modal |
| **4. Staff Admin Dashboard** | `js/views/staffAdmin.js` | Demo staff queue, multi-filter search, complaint detail modal, status update & staff remarks editor |
| **5. Analytics** | `js/views/analytics.js` | Total complaints, resolution rate, SVG status donut chart, category & building bar charts |
| **6. Feedback** | `js/views/feedback.js` | 1–5 ease-of-use rating form, local persistence, average score & rating distribution stats |

---

## Project Structure

```text
CampusFix/
├── index.html               # App shell, responsive sidebar, topbar, views, modal & toast containers
├── README.md                # Setup guide, architecture, and prototype scope notes
├── css/
│   ├── variables.css        # Navy, white, and teal design tokens
│   ├── layout.css           # Sidebar navigation, header, responsive breakpoints
│   └── components.css       # Cards, tables, forms, badges, timelines, charts, modals
└── js/
    ├── data.js              # Categories, buildings, floors, statuses, and sample demo data
    ├── storage.js           # LocalStorage CRUD, Report ID generator, metrics, reset demo data
    ├── utils.js             # Escaping, date/location formatting, timeline renderer, image compression
    ├── charts.js            # Zero-dependency SVG donut & horizontal bar charts
    ├── app.js               # Hash router, navigation, modal/toast wiring, demo reset handler
    └── views/
        ├── dashboard.js
        ├── reportForm.js
        ├── myReports.js
        ├── staffAdmin.js
        ├── analytics.js
        └── feedback.js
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
