"""File-based JSON storage for opportunities."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Iterable, List

from .models import Opportunity, ValidationError

DEFAULT_PATH = Path(os.environ.get("TRACKER_DATA_FILE", "deadlines.json"))


class Storage:
    def __init__(self, path: Path | str = DEFAULT_PATH) -> None:
        self.path = Path(path)

    def load(self) -> List[Opportunity]:
        if not self.path.exists():
            return []
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8") or "[]")
        except json.JSONDecodeError as exc:
            raise ValidationError(f"Data file {self.path} is not valid JSON.") from exc
        if not isinstance(raw, list):
            raise ValidationError(f"Data file {self.path} must contain a list of records.")
        return [Opportunity.from_dict(item) for item in raw]

    def save(self, items: Iterable[Opportunity]) -> None:
        payload = [item.to_dict() for item in items]
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_suffix(self.path.suffix + ".tmp")
        tmp.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        tmp.replace(self.path)

    def add(self, item: Opportunity) -> List[Opportunity]:
        items = self.load()
        if any(
            existing.name.lower() == item.name.lower() and existing.category == item.category
            for existing in items
        ):
            raise ValidationError(f"'{item.name}' already exists in {item.category}.")
        items.append(item)
        self.save(items)
        return items

    def remove(self, name: str) -> bool:
        items = self.load()
        kept = [i for i in items if i.name.lower() != name.strip().lower()]
        if len(kept) == len(items):
            return False
        self.save(kept)
        return True
