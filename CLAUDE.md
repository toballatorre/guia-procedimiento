# Conventions for this repository

- Code (folders, files, types, functions, comments, test names) in English, following React and TypeScript conventions. JSON field names stay as in the data files (Spanish). UI copy and README in Spanish (Chile/neutral Latin American).
- `src/domain` is pure: no React, no reading the system clock. The current time always arrives as `now`.
- Never rely on color alone for a state: icon + word.
- One branch and one pull request per phase; Conventional Commits.
- Tests: every test file starts with a `What / Why / Covers` comment (what it checks, why it exists, which rule R*, criterion CA*, story HU* or decision T* it covers). When adding or changing tests, update that comment and the table in `tests/README.md`, including the case count.
- Data is fictional and the instructions are examples, not real medical advice.
