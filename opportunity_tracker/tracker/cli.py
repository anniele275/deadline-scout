"""Command line interface for the deadline tracker."""

from __future__ import annotations

import argparse
import sys
from datetime import date

from .models import CATEGORIES, Opportunity, ValidationError
from .service import filter_opportunities, format_row
from .storage import DEFAULT_PATH, Storage


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="tracker",
        description="Track club, scholarship, and internship deadlines.",
    )
    parser.add_argument("--file", default=str(DEFAULT_PATH), help="JSON data file path.")
    sub = parser.add_subparsers(dest="command", required=True)

    add = sub.add_parser("add", help="Add an opportunity.")
    add.add_argument("name")
    add.add_argument("category", choices=CATEGORIES)
    add.add_argument("deadline", help="YYYY-MM-DD")
    add.add_argument("--notes", default="")

    listing = sub.add_parser("list", help="List opportunities.")
    listing.add_argument("--category", choices=CATEGORIES)
    listing.add_argument("--within", type=int, help="Only deadlines due within N days.")
    listing.add_argument("--hide-overdue", action="store_true")

    upcoming = sub.add_parser("upcoming", help="Show deadlines due soon.")
    upcoming.add_argument("--days", type=int, default=7)
    upcoming.add_argument("--category", choices=CATEGORIES)

    remove = sub.add_parser("remove", help="Remove an opportunity by name.")
    remove.add_argument("name")

    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    store = Storage(args.file)
    today = date.today()

    try:
        if args.command == "add":
            item = Opportunity.create(args.name, args.category, args.deadline, args.notes)
            store.add(item)
            print(f"Added: {format_row(item, today=today)}")
            return 0

        if args.command == "remove":
            if store.remove(args.name):
                print(f"Removed '{args.name}'.")
                return 0
            print(f"No opportunity named '{args.name}'.", file=sys.stderr)
            return 1

        if args.command == "upcoming":
            rows = filter_opportunities(
                store.load(), args.category, upcoming_within=args.days, today=today
            )
            within = args.days
        else:
            rows = filter_opportunities(
                store.load(),
                args.category,
                upcoming_within=args.within,
                include_overdue=not args.hide_overdue,
                today=today,
            )
            within = 7

        if not rows:
            print("No matching opportunities.")
            return 0
        for row in rows:
            print(format_row(row, within_days=within, today=today))
        return 0
    except ValidationError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
