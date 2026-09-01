"""Filtering and due-date flagging logic."""

from __future__ import annotations

from datetime import date
from typing import Iterable, List, Optional

from .models import Opportunity, validate_category


def filter_opportunities(
    items: Iterable[Opportunity],
    category: Optional[str] = None,
    upcoming_within: Optional[int] = None,
    include_overdue: bool = True,
    today: Optional[date] = None,
) -> List[Opportunity]:
    result = list(items)
    if category:
        wanted = validate_category(category)
        result = [i for i in result if i.category == wanted]
    if not include_overdue:
        result = [i for i in result if not i.is_overdue(today)]
    if upcoming_within is not None:
        if upcoming_within < 0:
            raise ValueError("upcoming_within must be zero or greater.")
        result = [i for i in result if i.is_upcoming(upcoming_within, today)]
    return sorted(result, key=lambda i: (i.deadline, i.name.lower()))


def flag(item: Opportunity, within_days: int = 7, today: Optional[date] = None) -> str:
    if item.is_overdue(today):
        return "OVERDUE"
    if item.is_upcoming(within_days, today):
        return "DUE SOON"
    return "OK"


def format_row(item: Opportunity, within_days: int = 7, today: Optional[date] = None) -> str:
    days = item.days_until(today)
    when = "today" if days == 0 else (f"in {days}d" if days > 0 else f"{abs(days)}d ago")
    return (
        f"[{flag(item, within_days, today):<8}] {item.deadline.isoformat()}  "
        f"{item.category:<11} {item.name} ({when})"
        + (f" - {item.notes}" if item.notes else "")
    )
