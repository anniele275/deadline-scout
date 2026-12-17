# Deadline Scout

Keep track of club, scholarship and internship deadlines in one place, and see at a glance what is due soon or already overdue.

The project has two parts that follow the same rules:

- **Web app** (React + TypeScript): add, edit and filter opportunities in the browser. Entries are saved in your browser's local storage.
- **Python CLI** (`opportunity_tracker/`): the same tracker from the command line, saved to a JSON file and covered by a pytest suite.

## Features

- Three categories: club, scholarship and internship
- A status flag on each deadline: **OVERDUE**, **DUE SOON** (within 7 days by default) or **OK**
- Filter by category or by "due within N days", and hide overdue items
- Input checks for names, dates (`YYYY-MM-DD`), note length and duplicates, matched between the web app and the CLI

## Run the web app

Requires Node.js and npm.

```sh
git clone https://github.com/anniele275/deadline-scout.git
cd deadline-scout
npm install
npm run dev
```

## Run the Python CLI

Requires Python 3.10 or newer.

```sh
cd opportunity_tracker
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python -m tracker.cli add "Gates Scholarship" scholarship 2026-11-01
python -m tracker.cli upcoming --days 14
python -m tracker.cli list --category internship
```

Example output:

```
[DUE SOON] 2026-09-15  club        Robotics Club (in 14d) - Bring resume
[OK      ] 2026-11-01  scholarship Gates Scholarship (in 61d)
```

More commands and options are in [opportunity_tracker/README.md](opportunity_tracker/README.md).

## Tests

```sh
cd opportunity_tracker
pytest
```

## Project layout

```
src/                    web app (routes, form, shared tracker logic in src/lib/opportunities.ts)
opportunity_tracker/
  tracker/              Python package: models, storage, filtering, CLI
  tests/                pytest suite
```

## Built with

TanStack Start, React, TypeScript, Tailwind CSS, Python and pytest.
