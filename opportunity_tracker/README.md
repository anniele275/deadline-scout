# Opportunity Deadline Tracker

A small Python CLI that stores **club, scholarship, and internship** deadlines in a JSON file,
filters them by category, and flags what is due soon or overdue.

## Features

- File-based JSON storage (atomic writes, corrupt-file detection)
- Strict input validation (name, category, `YYYY-MM-DD` date, notes length, duplicates)
- Filter by category, by "due within N days", and hide overdue items
- Flags: `OVERDUE`, `DUE SOON`, `OK`
- Pytest suite covering validation, filtering, flagging, storage, and the CLI

## Setup

```bash
git clone <your-repo-url>
cd opportunity_tracker
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Requires Python 3.10+.

## Usage

```bash
python -m tracker.cli add "Robotics Club" club 2026-09-15 --notes "Bring resume"
python -m tracker.cli add "Gates Scholarship" scholarship 2026-11-01
python -m tracker.cli list
python -m tracker.cli list --category internship
python -m tracker.cli upcoming --days 14
python -m tracker.cli list --hide-overdue
python -m tracker.cli remove "Robotics Club"
```

Data is stored in `deadlines.json` by default. Override with `--file path.json`
or the `TRACKER_DATA_FILE` environment variable.

Example output:

```
[DUE SOON] 2026-09-15  club        Robotics Club (in 14d) - Bring resume
[OK      ] 2026-11-01  scholarship Gates Scholarship (in 61d)
```

## Tests

```bash
pytest
```

## Publishing to GitHub

```bash
git init
git add .
git commit -m "Opportunity deadline tracker"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

## Project layout

```
tracker/
  models.py    # Opportunity dataclass + validation
  storage.py   # JSON file persistence
  service.py   # filtering, flagging, formatting
  cli.py       # argparse command line interface
tests/
  test_tracker.py
```
