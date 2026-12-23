# Project Dhurandhar
A mission-based website that helps students learn full-stack skills for internships.

## Pages
- `index.html`: home
- `mission.html`: choose a language
- `learn-*.html`: one tutorial per language (9)
- `my_progress.html`: completion tracking
- `login.html`, `signup.html`: demo forms only

## Code
Plain HTML, CSS and JavaScript (`app.js`). No build step.

## Run
`python3 -m http.server`, then open http://localhost:8000

## Add a lesson
Add an `<li>` to the list in the matching `learn-*.html`.

## Limits
Progress is stored in the browser. Login, signup and social sign-in need a backend.
