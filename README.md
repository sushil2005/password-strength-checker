# Password Strength Checker

A clean, privacy-focused **Password Strength Checker** built with HTML5, CSS3, and Vanilla JavaScript. All password analysis runs locally in your browser—passwords are never stored, logged, or sent over the network.

## Features

- **Instant Password Analysis**: Evaluates password strength in real time as you type across five levels (*Very Weak*, *Weak*, *Medium*, *Strong*, and *Very Strong*).
- **Colored Strength Progress Bar**: Visualizes strength levels clearly alongside a descriptive status label.
- **Requirements Checklist**: Tracks five core password criteria with visual checkmarks:
  - Minimum 8 characters
  - Uppercase letters (`A-Z`)
  - Lowercase letters (`a-z`)
  - Numbers (`0-9`)
  - Special characters (`!@#$%^&*`, etc.)
- **Dynamic Suggestions**: Provides specific, actionable tips to address missing criteria or common/predictable patterns, and displays a confirmation message once all requirements are met.
- **Show/Hide & Clear Controls**: Toggle password visibility or reset the input quickly.
- **Light & Dark Mode**: Instant theme switching with `localStorage` persistence for the selected theme only.

## Project Structure

- `index.html` — Semantic HTML5 layout and accessible controls
- `style.css` — Clean CSS3 styling with light/dark theme variables and responsive design
- `script.js` — Vanilla JavaScript password evaluation logic, DOM updates, and theme toggle
- `README.md` — Project documentation

## Privacy

- All checks are performed locally in memory within your browser.
- Passwords are never saved to `localStorage`, `sessionStorage`, or cookies, and are never printed to the console or transmitted to any server.
