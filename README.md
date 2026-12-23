# Project Dhurandhar

A mission-based learning website that helps beginners build full-stack foundations for internships.

## Frontend learning path

Part 1 is designed for learners who are new to web development:

- `learn-html.html`: 14 lessons on document structure, content, links, forms and accessibility.
- `learn-css.html`: 14 lessons on selectors, the box model, layout, responsive design and visual systems.
- `learn-javascript.html`: 14 lessons on programming basics, DOM behavior, state, storage and async code.
- `learn-react.html`: 14 Foundation lessons on components, props, state, forms, effects and application design.
- `learn-*-intermediate.html` and `learn-*-advanced.html`: follow-on lessons, projects and quizzes for each Frontend track.

Each track has Foundation (14 lessons), Intermediate (8 lessons) and Advanced (8 lessons). Every level has project milestones and quizzes after lessons 4 and 8; Foundation also has milestones after lessons 11 and 14. Learners can mark each lesson complete; completion is saved locally and updates level and track progress bars. Finishing all 30 lessons across a track completes it. Backend missions unlock after all four Frontend tracks are complete. Learners can save a public GitHub repository URL for each project. Links, quiz results and lesson progress are currently stored in the browser on that device; account-based and cross-device storage will need a backend.

## Other pages

- `index.html`: home page
- `mission.html`: choose a learning track
- `my_progress.html`: per-level and per-lesson Frontend progress, track bars and chapter completion
- `login.html`, `signup.html`: demo forms only
- `images/`: site images and icons
- `js/`: curriculum, progress, storage and interface modules

## Run locally

From this folder, run `python3 -m http.server` and open `http://localhost:8000`.

## Current limits

Lesson and chapter progress, quiz feedback and project links are browser-local. Login and signup do not create accounts. A learner needs their own GitHub account to upload project code; the project form here saves a repository link only.
