"""Domain model and validation for opportunities."""

from __future__ import annotations

from dataclasses import dataclass, asdict
from datetime import date, datetime
from typing import Any, Dict

CATEGORIES = ("club", "scholarship", "internship")
DATE_FORMAT = "%Y-%m-%d"
MAX_NAME_LEN = 120
MAX_NOTES_LEN = 500


class ValidationError(ValueError):
    """Raised when user supplied data is invalid."""


def validate_name(value: Any) -> str:
    if not isinstance(value, str):
        raise ValidationError("Name must be text.")
    name = value.strip()
    if not name:
        raise ValidationError("Name cannot be empty.")
    if len(name) > MAX_NAME_LEN:
        raise ValidationError(f"Name must be at most {MAX_NAME_LEN} characters.")
    return name


def validate_category(value: Any) -> str:
    if not isinstance(value, str):
        raise ValidationError("Category must be text.")
    category = value.strip().lower()
    if category not in CATEGORIES:
        raise ValidationError(f"Category must be one of: {', '.join(CATEGORIES)}.")
    return category


def validate_deadline(value: Any) -> date:
    if isinstance(value, date):
        return value
    if not isinstance(value, str):
        raise ValidationError("Deadline must be a YYYY-MM-DD string.")
    try:
        return datetime.strptime(value.strip(), DATE_FORMAT).date()
    except ValueError as exc:  # bad format or impossible date
        raise ValidationError("Deadline must be a valid date in YYYY-MM-DD form.") from exc


def validate_notes(value: Any) -> str:
    if value is None:
        return ""
    if not isinstance(value, str):
        raise ValidationError("Notes must be text.")
    notes = value.strip()
    if len(notes) > MAX_NOTES_LEN:
        raise ValidationError(f"Notes must be at most {MAX_NOTES_LEN} characters.")
    return notes


@dataclass(frozen=True)
class Opportunity:
    name: str
    category: str
    deadline: date
    notes: str = ""

    @classmethod
    def create(cls, name: Any, category: Any, deadline: Any, notes: Any = "") -> "Opportunity":
        return cls(
            name=validate_name(name),
            category=validate_category(category),
            deadline=validate_deadline(deadline),
            notes=validate_notes(notes),
        )

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Opportunity":
        if not isinstance(data, dict):
            raise ValidationError("Each stored record must be an object.")
        return cls.create(
            data.get("name"),
            data.get("category"),
            data.get("deadline"),
            data.get("notes", ""),
        )

    def to_dict(self) -> Dict[str, Any]:
        payload = asdict(self)
        payload["deadline"] = self.deadline.strftime(DATE_FORMAT)
        return payload

    def days_until(self, today: date | None = None) -> int:
        today = today or date.today()
        return (self.deadline - today).days

    def is_upcoming(self, within_days: int = 7, today: date | None = None) -> bool:
        days = self.days_until(today)
        return 0 <= days <= within_days

    def is_overdue(self, today: date | None = None) -> bool:
        return self.days_until(today) < 0
