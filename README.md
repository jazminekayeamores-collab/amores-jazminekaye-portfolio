# Jazmine Kaye Amores | JSON-Driven Portfolio

**Author:** Jazmine Kaye Amores (FVGW1)
**Course:** IT 110 Final Project

## Description
A personal portfolio website whose content is loaded from `data/portfolio.json` with `fetch()` and rendered into the page with JavaScript.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), vanilla JavaScript, static JSON, GitHub Pages.

## Features
- Content loaded from JSON and rendered with loops (skills, projects, education, social links)
- Loading message and visible error message
- Scroll animations (sections and cards fade in one after another, mountains/glow drift)
- Scroll progress bar and a hero glow that follows the pointer
- Mobile navigation menu
- Project filter by technology (buttons are built from the JSON)
- Project gallery viewer (opens a project's `gallery` images from the JSON, with next/previous, keyboard arrows, and Esc)
- Back-to-top button
- Active navigation link while scrolling

## Projects shown
- Face-Based Attendance System (Python, OpenCV)
- Farm Assist (Figma, UI Design)
- Club Jersey Design (Figma, Graphic Design)
- Home Energy Tracker (Java, JavaFX, SQLite)

## Add a new project
Add an object to the `projects` array in `data/portfolio.json` with `title`, `description`, `image`, `technologies`, and `link`. Refresh the page; no HTML or JavaScript changes are needed.

## Links
- Repository: https://github.com/jazminekayeamores-collab/amores-jazminekaye-portfolio
- Live site: https://jazminekayeamores-collab.github.io/amores-jazminekaye-portfolio/

## Screenshots
![Desktop view](screenshots/desktop.png)
![Mobile view](screenshots/mobile.png)

## Run locally
Browsers block `fetch()` on `file://` pages, so use a local server: `python -m http.server`, then open http://localhost:8000.
