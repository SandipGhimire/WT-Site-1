# Ramechhap School Access Directory (SDG 4: Quality Education)

**Course:** Web Technology (BIT60124) · Assignment 1 (Units 1–3) · Phoenix College of Management  
**Live Site (GitHub Pages):** https://SandipGhimire.github.io/WT-Site-1/

## SDG & Local Problem

- **UN SDG:** SDG 4 — *Quality Education* (ensure inclusive and equitable quality education and promote lifelong learning opportunities for all).
- **Local Area:** Manthali Municipality, Likhu Tamakoshi Rural Municipality, and Gokulganga Rural Municipality in **Ramechhap District, Nepal** (Manthali – Khimti – Betali – Rasnalu – Thosebazar – Pharpu corridor).
- **The Problem:** According to the **Nepal National Census 2021 (National Statistics Office)**, Ramechhap District's literacy rate is **68.09%**, below the national average of **76.2%**. Parents and students in rural wards often struggle to compare nearby community schools—especially which campuses offer Grade 8 vs. Grade 10 vs. +2/CTEVT, what approximate annual costs apply, and which schools provide science/computer labs or libraries.
- **Who It Helps:** Local parents, students transitioning from Basic (ECD–8) to Secondary (+2), and community members looking for verified public school information in one mobile-friendly page.

## Features

Built strictly with **plain HTML5, CSS3, and ES6+ JavaScript** (zero frameworks or external libraries):

- **Dynamic JSON Loading:** Fetches 15 real local school records from `data.json` using `fetch()` with friendly error handling.
- **Live Search, Filter & Sort:** Case-insensitive search across name, municipality, ward, route stop, and facilities; category filter (`Basic`, `Secondary`, `Secondary (+2)`, `Secondary (+2 & CTEVT)`); ascending/descending sort by estimated annual cost (`estAnnualFeeNpr`).
- **Live Summary Panel (`reduce()`):** Displays schools shown, average estimated annual cost, count of `+2` campuses, and saved favourites—updating automatically with every filter change.
- **Saved Favourites (`localStorage` + Event Delegation):** Single delegated click listener on the card grid saves and restores favourite schools across reloads.
- **Report a New School / Update Form:** Accessible form with client-side JavaScript validation, inline field-level error messages, and `localStorage` persistence.
- **Responsive & Accessible:** Mobile-first CSS with CSS custom properties, Flexbox + Grid layout, tested for `360px` (phone) and `1280px` (laptop), full keyboard navigation, and descriptive `alt` text.
- **Stretch Features Included:**
  - Pure HTML/CSS horizontal bar chart comparing estimated annual costs.
  - Dark mode toggle persisted in `localStorage`.
  - Shareable filtered URLs using `URLSearchParams` (e.g., `?category=Basic&sort=cost-asc`).

## Repository Structure

```text
WT-Site-1/
├── index.html          # Semantic HTML5 single-page layout
├── style.css           # Mobile-first CSS3 with custom properties, Flexbox, Grid, and dark mode
├── script.js           # Plain ES6+ JavaScript (fetch, map/filter/reduce, delegation, localStorage)
├── data.json           # 15 real community school records in Ramechhap District
├── images/             # Corridor route illustration & DevTools screenshots
│   ├── ramechhap-corridor.svg
│   ├── first_load.png
│   └── cached.png
├── sources.md          # Provenance of all 15 school records and census figures
├── NETWORK.md          # Unit 1 HTTP, caching, URL anatomy, DNS (nslookup), and static vs dynamic analysis
└── lighthouse.png      # Lighthouse report screenshot of the live GitHub Pages site
```

## Lighthouse Audit (Live GitHub Pages Site)

- **Performance:** 100
- **Accessibility:** 100
- **Best Practices:** 96
- **SEO:** 100

![Lighthouse audit report for the live GitHub Pages site](lighthouse.png)

## Running Locally

Because `fetch('./data.json')` requires HTTP/HTTPS (browsers block `fetch()` over `file://`), run a local server from the repository folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser (or use the **Live Server** extension in VS Code).
